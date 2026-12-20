import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { paginate, type Paginated, type PaginateQuery } from 'nestjs-paginate';
import { EntityManager, Repository } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';
import { Category } from '@/modules/category/entities';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { ProductMedia } from '@/modules/media/entities';
import {
  type ProductMediaView,
  toProductMediaResponse,
} from '@/modules/media/schemas';
import { Product } from '@/modules/product/entities';
import { ProductEvent, ProductStatus } from '@/modules/product/enums';
import { transitionProduct } from '@/modules/product/machines/product.machine';
import { PRODUCT_PAGINATION_CONFIG } from '@/modules/product/pagination.config';
import { ProductService } from '@/modules/product/product.service';
import {
  type ProductView,
  toProductResponse,
} from '@/modules/product/schemas/product.schema';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import { ProductModeration } from './entities';
import {
  type ModerateProductInput,
  publishProductSchema,
  type SuspendProductInput,
} from './schemas/moderation.schema';

@Injectable()
export class ModerationService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly storage: StorageService,
    private readonly outboxService: OutboxService,
    private readonly productService: ProductService,
  ) {}

  async submit(id: string, shopId?: string): Promise<void> {
    await this.productRepository.manager.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, ...(shopId && { shopId }) },
        lock: { mode: 'pessimistic_write' },
      });
      const nextStatus = transitionProduct(
        product.status,
        { type: ProductEvent.SUBMIT },
        'Only a draft can be submitted',
      );
      await this.validateForPublication(manager, product);
      product.status = nextStatus;
      const moderation = await manager.findOneBy(ProductModeration, {
        productId: product.id,
      });
      await manager.save(ProductModeration, {
        ...moderation,
        productId: product.id,
        version: (moderation?.version ?? 0) + 1,
        reason: null,
      });
      await manager.save(Product, product);
    });
  }

  async cancelSubmission(id: string, shopId?: string): Promise<void> {
    await this.productRepository.manager.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, ...(shopId && { shopId }) },
        lock: { mode: 'pessimistic_write' },
      });
      product.status = transitionProduct(
        product.status,
        { type: ProductEvent.CANCEL },
        'Only a pending submission can be cancelled',
      );
      await manager.save(Product, product);
    });
  }

  async moderate(
    id: string,
    adminId: string,
    input: ModerateProductInput,
  ): Promise<void> {
    await this.productRepository.manager.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, moderation: { productId: id } },
        relations: { moderation: true },
        lock: { mode: 'pessimistic_write', tables: ['products'] },
      });
      const { moderation } = product as Product & {
        moderation: ProductModeration;
      };
      const reviewIsStale =
        product.status !== ProductStatus.PENDING_REVIEW ||
        moderation.version !== input.version;
      if (reviewIsStale) {
        throw new ConflictException(
          'The submitted review is no longer current',
        );
      }
      if (input.decision === 'APPROVE') {
        await this.validateForPublication(manager, product);
        product.status = transitionProduct(product.status, {
          type: ProductEvent.APPROVE,
        });
        product.publishedAt ??= new Date();
      } else {
        product.status = transitionProduct(product.status, {
          type: ProductEvent.REJECT,
        });
      }
      moderation.reason = input.decision === 'REJECT' ? input.reason! : null;
      await manager.save(ProductModeration, moderation);
      await manager.save(Product, product);
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.PRODUCT_REVIEW_DECIDED,
        resourceId: product.id,
        payload: {
          productId: product.id,
          shopId: product.shopId,
          moderationId: moderation.id,
          version: moderation.version,
          status: product.status,
        },
      });
    });
  }

  async suspend(
    id: string,
    { reason, version }: SuspendProductInput,
  ): Promise<void> {
    await this.productRepository.manager.transaction(async (manager) => {
      await this.suspendProduct(manager, id, reason, version);
    });
  }

  async suspendProduct(
    manager: EntityManager,
    id: string,
    reason: string,
    expectedVersion: number,
  ) {
    const product = await manager.findOneOrFail(Product, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    product.status = transitionProduct(
      product.status,
      { type: ProductEvent.SUSPEND },
      'Only an available listing can be suspended',
    );
    const moderation = await manager.findOneByOrFail(ProductModeration, {
      productId: id,
    });
    if (moderation.version !== expectedVersion)
      throw new ConflictException('Product moderation snapshot changed');

    await manager.save(ProductModeration, { ...moderation, reason });
    await manager.save(Product, product);
    return { product, moderation };
  }

  findOneForShop(id: string, shopId: string): Promise<ProductModeration> {
    return this.productRepository.manager.findOneOrFail(ProductModeration, {
      where: { productId: id, product: { shopId } },
    });
  }

  async findOne(id: string): Promise<
    Omit<ProductView, 'moderation' | 'media'> & {
      media: ProductMediaView[];
      moderation: { version: number; reason: string | null };
    }
  > {
    const product = await this.productRepository
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.moderation', 'moderation')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.shop', 'shop')
      .leftJoinAndSelect('shop.logoMedia', 'shopLogo')
      .leftJoinAndSelect('product.media', 'productMedia')
      .leftJoinAndSelect('productMedia.media', 'media')
      .where('product.id = :id', { id })
      .getOneOrFail();
    const moderation = product.moderation!;
    const media = (product.media ?? [])
      .slice()
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.createdAt.getTime() - b.createdAt.getTime(),
      )
      .map((link) => toProductMediaResponse(link, this.storage));
    return {
      ...toProductResponse(product, this.storage),
      media,
      moderation: {
        version: moderation.version,
        reason: moderation.reason,
      },
    };
  }

  async findAll(query: PaginateQuery): Promise<Paginated<ProductView>> {
    const builder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.shop', 'shop')
      .leftJoinAndSelect('shop.logoMedia', 'shopLogo')
      .leftJoinAndSelect('product.media', 'productMedia')
      .leftJoinAndSelect('productMedia.media', 'media')
      .innerJoin(
        ProductModeration,
        'moderation',
        'moderation.productId = product.id',
      );
    if (!query.filter?.status) {
      builder.where('product.status = :status', {
        status: ProductStatus.PENDING_REVIEW,
      });
    }
    const result = await paginate(query, builder, PRODUCT_PAGINATION_CONFIG);
    return {
      ...result,
      data: result.data.map((product) =>
        toProductResponse(product, this.storage),
      ),
    };
  }

  private async validateForPublication(
    manager: EntityManager,
    product: Product,
  ): Promise<void> {
    if (!publishProductSchema.safeParse(product).success) {
      throw new BadRequestException(
        'Title, category, condition, description and a valid price are required',
      );
    }
    const category = await manager.findOneByOrFail(Category, {
      id: product.categoryId,
      isActive: true,
    });
    const requiredMeasurementsAreMissing = category.requiredMeasurements.some(
      (key) => !product.measurements[key] || product.measurements[key] <= 0,
    );
    if (requiredMeasurementsAreMissing) {
      throw new BadRequestException(
        'Required category measurements are missing',
      );
    }
    await manager.findOneByOrFail(Shop, {
      id: product.shopId,
      status: ShopStatus.ACTIVE,
    });
    const links = await manager.findBy(ProductMedia, {
      productId: product.id,
    });
    if (links.length < 3 || !links.some((link) => link.role === 'COVER')) {
      throw new BadRequestException(
        'At least three images and a cover are required',
      );
    }
    if (links.some((link) => !link.angle))
      throw new BadRequestException('Every image must declare its angle');
    const angles = new Set(links.map((link) => link.angle));
    if (!angles.has('FRONT') || !angles.has('BACK'))
      throw new BadRequestException('Front and back images are required');
    const ids = new Set(links.map((link) => link.mediaId));
    const defectImagesAreInvalid = product.defects.some(
      (defect) =>
        !defect.mediaIds.length || defect.mediaIds.some((id) => !ids.has(id)),
    );
    if (defectImagesAreInvalid) {
      throw new BadRequestException(
        'Every defect must reference images attached to this product',
      );
    }
  }
}
