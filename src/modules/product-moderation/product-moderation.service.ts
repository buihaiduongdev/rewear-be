import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { type Paginated, type PaginateQuery } from 'nestjs-paginate';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';
import { Category } from '@/modules/category/entities';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { ProductMedia } from '@/modules/media/entities';
import { suspendProductForModeration } from '@/modules/product-moderation/suspend-product.policy';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import {
  createProductQueryBuilder,
  findManagedProduct,
  paginateProducts,
} from '@/modules/product/product-query';
import { type ProductView } from '@/modules/product/schemas/product.schema';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import { ProductModeration } from './entities';
import type {
  ModerateProductInput,
  SuspendProductInput,
} from './product-moderation.schema';

@Injectable()
export class ProductModerationService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly dataSource: DataSource,
    private readonly storage: StorageService,
    private readonly outboxService: OutboxService,
  ) {}

  async submit(id: string, shopId?: string): Promise<ProductView> {
    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, ...(shopId && { shopId }) },
        lock: { mode: 'pessimistic_write' },
      });
      if (product.status !== ProductStatus.DRAFT)
        throw new ConflictException('Only a draft can be submitted');
      await this.validateForPublication(manager, product);
      await this.queueForReview(manager, product);
    });
    return findManagedProduct(this.productRepository, id, this.storage);
  }

  async cancelSubmission(id: string, shopId?: string): Promise<ProductView> {
    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, ...(shopId && { shopId }) },
        lock: { mode: 'pessimistic_write' },
      });
      if (product.status !== ProductStatus.PENDING_REVIEW) {
        throw new ConflictException(
          'Only a pending submission can be cancelled',
        );
      }
      product.status = ProductStatus.DRAFT;
      await manager.save(Product, product);
    });
    return findManagedProduct(this.productRepository, id, this.storage);
  }

  async moderate(
    id: string,
    adminId: string,
    input: ModerateProductInput,
  ): Promise<ProductView> {
    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      const moderation = await manager.findOneByOrFail(ProductModeration, {
        productId: id,
      });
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
        product.status = ProductStatus.ACTIVE;
        product.publishedAt ??= new Date();
      } else {
        product.status = ProductStatus.REJECTED;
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
    return findManagedProduct(this.productRepository, id, this.storage);
  }

  async suspend(
    id: string,
    adminId: string,
    { reason }: SuspendProductInput,
  ): Promise<ProductView> {
    await this.dataSource.transaction(async (manager) => {
      await suspendProductForModeration(manager, id, reason);
    });
    return findManagedProduct(this.productRepository, id, this.storage);
  }

  async findModeration(
    id: string,
    shopId?: string,
  ): Promise<ProductModeration> {
    if (shopId) {
      await this.productRepository.findOneByOrFail({ id, shopId });
    }
    return this.dataSource
      .getRepository(ProductModeration)
      .findOneByOrFail({ productId: id });
  }

  async findForReview(id: string): Promise<ProductView> {
    await this.dataSource
      .getRepository(ProductModeration)
      .findOneByOrFail({ productId: id });
    return findManagedProduct(this.productRepository, id, this.storage);
  }

  async findReviewQueue(query: PaginateQuery): Promise<Paginated<ProductView>> {
    const builder = createProductQueryBuilder(this.productRepository).innerJoin(
      ProductModeration,
      'moderation',
      'moderation.productId = product.id',
    );
    if (!query.filter?.status) {
      builder.where('product.status = :status', {
        status: ProductStatus.PENDING_REVIEW,
      });
    }
    return paginateProducts(builder, query, this.storage);
  }

  async queueForReview(
    manager: EntityManager,
    product: Product,
  ): Promise<void> {
    const moderation = await manager.findOneBy(ProductModeration, {
      productId: product.id,
    });
    if (moderation) {
      moderation.version += 1;
      moderation.reason = null;
      await manager.save(ProductModeration, moderation);
    } else {
      await manager.save(
        ProductModeration,
        manager.create(ProductModeration, {
          productId: product.id,
          version: 1,
          reason: null,
        }),
      );
    }
    product.status = ProductStatus.PENDING_REVIEW;
    await manager.save(Product, product);
  }

  async validateForPublication(
    manager: EntityManager,
    product: Product,
  ): Promise<void> {
    const categoryId = product.categoryId;
    const publicationDetailsAreMissing =
      !product.title ||
      !categoryId ||
      !product.condition ||
      !product.description?.trim() ||
      !product.price ||
      product.price <= 0;
    if (publicationDetailsAreMissing) {
      throw new BadRequestException(
        'Title, category, condition, description and a positive price are required',
      );
    }
    const category = await manager.findOneByOrFail(Category, {
      id: categoryId,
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
    const links = await this.getMedia(manager, product.id);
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

  private getMedia(
    manager: EntityManager,
    productId: string,
  ): Promise<ProductMedia[]> {
    return manager.find(ProductMedia, {
      where: { productId },
      relations: { media: true },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }
}
