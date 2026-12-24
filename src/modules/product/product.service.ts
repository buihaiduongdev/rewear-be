import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { paginate, type Paginated, type PaginateQuery } from 'nestjs-paginate';
import {
  Brackets,
  DataSource,
  type FindOptionsWhere,
  In,
  IsNull,
  Not,
  Repository,
} from 'typeorm';

import { AiInfrastructureService } from '@/infrastructure/ai/ai-infrastructure.service';
import { StorageService } from '@/infrastructure/storage';
import { CartAvailability } from '@/modules/cart/enums/cart-availability.enum';
import { Category } from '@/modules/category/entities';
import { ShopKyc } from '@/modules/shop-kyc/entities/shop-kyc.entity';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import {
  MAX_PRODUCT_DESCRIPTION_LENGTH,
  PRODUCT_DESCRIPTION_INSTRUCTIONS,
} from './constants/product.constant';
import { Product } from './entities';
import { ProductEvent, ProductStatus } from './enums';
import { transitionProduct } from './machines/product.machine';
import { PRODUCT_PAGINATION_CONFIG } from './pagination.config';
import {
  type CreateProductInput,
  type ProductView,
  type SuggestDescriptionInput,
  type SuggestDescriptionResponse,
  toProductResponse,
  type UpdateProductInput,
} from './schemas';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly dataSource: DataSource,
    private readonly storage: StorageService,
    private readonly aiInfrastructureService: AiInfrastructureService,
  ) {}

  async findAll(
    query: PaginateQuery,
    shopId?: string,
  ): Promise<Paginated<ProductView>> {
    const builder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.shop', 'shop')
      .leftJoinAndSelect('shop.logoMedia', 'shopLogo')
      .leftJoinAndSelect('product.media', 'productMedia')
      .leftJoinAndSelect('productMedia.media', 'media');

    if (shopId !== undefined) {
      builder.where('product.shopId = :shopId', { shopId });
    } else {
      builder
        .where('product.status = :status', { status: ProductStatus.ACTIVE })
        .andWhere('category.isActive = true')
        .andWhere('shop.status = :shopStatus', {
          shopStatus: ShopStatus.ACTIVE,
        });
    }

    const searchTerm = query.search?.trim();
    const paginateQuery = searchTerm ? { ...query, search: undefined } : query;
    if (searchTerm) {
      builder.andWhere(
        new Brackets((qb) => {
          qb.where('product.title ILIKE :search', { search: `%${searchTerm}%` })
            .orWhere('product.brand ILIKE :search', {
              search: `%${searchTerm}%`,
            })
            .orWhere('product.color ILIKE :search', {
              search: `%${searchTerm}%`,
            })
            .orWhere('category.name ILIKE :search', {
              search: `%${searchTerm}%`,
            })
            .orWhere('shop.name ILIKE :search', { search: `%${searchTerm}%` });
        }),
      );
    }

    const result = await paginate(
      paginateQuery,
      builder,
      PRODUCT_PAGINATION_CONFIG,
    );
    return {
      ...result,
      data: result.data.map((product) =>
        toProductResponse(product, this.storage),
      ),
    };
  }

  async findOne(
    id: string,
    scope: 'public' | 'internal' | { shopId?: string } = 'public',
  ): Promise<ProductView> {
    const where: FindOptionsWhere<Product> = { id };
    if (scope === 'public') {
      where.status = In([
        ProductStatus.ACTIVE,
        ProductStatus.HELD,
        ProductStatus.SOLD,
      ]);
      where.category = { isActive: true };
      where.shop = { status: ShopStatus.ACTIVE };
    } else if (typeof scope === 'object') {
      if (!scope.shopId) throw new NotFoundException('Product not found');
      where.shopId = scope.shopId;
    }

    const product = await this.productRepository.findOneOrFail({
      where,
      relations: {
        category: true,
        shop: { logoMedia: true },
        media: { media: true },
      },
    });
    const ownerVerified = product.shop
      ? await this.productRepository.manager.existsBy(ShopKyc, {
          shopId: product.shopId,
          submittedAt: Not(IsNull()),
          reviewedAt: Not(IsNull()),
          reviewedById: Not(IsNull()),
        })
      : undefined;
    return toProductResponse(product, this.storage, ownerVerified);
  }

  async create(
    currentUserId: string,
    input: CreateProductInput,
  ): Promise<ProductView> {
    await this.categoryRepository.findOneByOrFail({
      id: input.categoryId,
      isActive: true,
    });
    await this.productRepository.manager.findOneByOrFail(Shop, {
      id: input.shopId,
      status: ShopStatus.ACTIVE,
    });
    const product = await this.productRepository.save(input);
    return this.findOne(product.id, 'internal');
  }

  async update(
    id: string,
    currentUserId: string,
    input: UpdateProductInput,
    shopId: string,
  ): Promise<ProductView> {
    if (input.categoryId) {
      await this.categoryRepository.findOneByOrFail({
        id: input.categoryId,
        isActive: true,
      });
    }

    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, ...(shopId && { shopId }) },
        lock: { mode: 'pessimistic_write' },
      });
      product.status = transitionProduct(
        product.status,
        { type: ProductEvent.EDIT },
        'This product cannot be edited in its current state',
      );
      manager.merge(Product, product, input);
      await manager.save(Product, product);
    });
    return this.findOne(id, 'internal');
  }

  async suggestProductDescription(
    input: SuggestDescriptionInput,
  ): Promise<SuggestDescriptionResponse> {
    try {
      const { rawResponse, modelName } =
        await this.aiInfrastructureService.generate({
          prompt: this.buildPrompt(input),
          instructions: PRODUCT_DESCRIPTION_INSTRUCTIONS,
        });
      return {
        description: rawResponse.slice(0, MAX_PRODUCT_DESCRIPTION_LENGTH),
        model: modelName,
      };
    } catch {
      throw new ServiceUnavailableException(
        'AI description suggestion is currently unavailable',
      );
    }
  }

  static evaluateProductAvailability(
    product?: Product | null,
  ): CartAvailability {
    if (
      !product ||
      product.shop?.status !== ShopStatus.ACTIVE ||
      !product.category?.isActive
    )
      return CartAvailability.UNAVAILABLE;

    if (product.status === ProductStatus.HELD) return CartAvailability.HELD;
    if (product.status === ProductStatus.SOLD) return CartAvailability.SOLD;
    if (product.status === ProductStatus.ACTIVE)
      return CartAvailability.AVAILABLE;
    return CartAvailability.UNAVAILABLE;
  }

  private buildPrompt(input: SuggestDescriptionInput): string {
    const lines: string[] = [`Product name: ${input.title}`];

    if (input.categoryName) lines.push(`Category: ${input.categoryName}`);
    if (input.brand) lines.push(`Brand: ${input.brand}`);
    if (input.condition) lines.push(`Condition: ${input.condition}`);
    if (input.size) lines.push(`Size: ${input.size}`);
    if (input.color) lines.push(`Color: ${input.color}`);
    if (input.material) lines.push(`Material: ${input.material}`);

    if (input.measurements && Object.keys(input.measurements).length > 0) {
      const formatted = Object.entries(input.measurements)
        .map(([key, value]) => `${key}: ${value}cm`)
        .join(', ');
      lines.push(`Measurements: ${formatted}`);
    }

    if (input.repairs) lines.push(`Repairs: ${input.repairs}`);
    if (input.defects?.length) {
      lines.push(`Defects: ${input.defects.join('; ')}`);
    }
    if (input.notes) lines.push(`Additional notes: ${input.notes}`);

    return lines.join('\n');
  }
}
