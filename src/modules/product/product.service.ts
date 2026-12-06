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
import { ProductModeration } from '@/modules/product-moderation/entities';
import { ProductModerationService } from '@/modules/product-moderation/product-moderation.service';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import { Product } from './entities';
import { ProductStatus } from './enums';
import {
  createProductQueryBuilder,
  findManagedProduct,
  paginateProducts,
} from './product-query';
import {
  type CreateProductInput,
  type ProductView,
  toProductResponse,
  type UpdateProductInput,
  type UpdateProductStatusInput,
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
    private readonly moderationService: ProductModerationService,
  ) {}

  findAll(query: PaginateQuery): Promise<Paginated<ProductView>> {
    const queryBuilder = createProductQueryBuilder(this.productRepository)
      .where('product.status = :status', { status: ProductStatus.ACTIVE })
      .andWhere('category.isActive = true')
      .andWhere('shop.status = :shopStatus', {
        shopStatus: ShopStatus.ACTIVE,
      });

    return paginateProducts(queryBuilder, query, this.storage);
  }

  findMine(
    shopId: string,
    query: PaginateQuery,
  ): Promise<Paginated<ProductView>> {
    const queryBuilder = createProductQueryBuilder(
      this.productRepository,
    ).where('product.shopId = :shopId', { shopId });
    return paginateProducts(queryBuilder, query, this.storage);
  }

  async findOne(id: string): Promise<ProductView> {
    const product = await this.productRepository.findOneOrFail({
      where: {
        id,
        status: ProductStatus.ACTIVE,
        category: { isActive: true },
        shop: { status: ShopStatus.ACTIVE },
      },
      relations: {
        category: true,
        shop: { logoMedia: true },
        media: { media: true },
      },
    });
    return toProductResponse(product, this.storage);
  }

  findManaged(id: string, shopId?: string): Promise<ProductView> {
    return findManagedProduct(this.productRepository, id, this.storage, shopId);
  }

  async create(
    currentUserId: string,
    input: CreateProductInput,
  ): Promise<ProductView> {
    await this.categoryRepository.findOneByOrFail({
      id: input.categoryId,
      isActive: true,
    });
    const product = await this.dataSource.transaction(async (manager) => {
      await manager.findOneByOrFail(Shop, {
        id: input.shopId,
        status: ShopStatus.ACTIVE,
      });
      return manager.save(Product, input);
    });
    return this.findManaged(product.id);
  }

  async update(
    id: string,
    currentUserId: string,
    input: UpdateProductInput,
    shopId: string,
  ): Promise<ProductView> {
    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, ...(shopId && { shopId }) },
        lock: { mode: 'pessimistic_write' },
      });
      this.assertEditable(product);
      if (input.categoryId)
        await manager.findOneByOrFail(Category, {
          id: input.categoryId,
          isActive: true,
        });
      const isPublished = [ProductStatus.ACTIVE, ProductStatus.HIDDEN].includes(
        product.status,
      );
      manager.merge(Product, product, input);
      if (isPublished) {
        const missingRequired =
          !product.title ||
          !product.categoryId ||
          !product.condition ||
          !product.description?.trim() ||
          !product.price ||
          product.price <= 0;
        if (missingRequired) {
          throw new BadRequestException(
            'Title, category, condition, description and a positive price are required',
          );
        }
        await this.moderationService.queueForReview(manager, product);
        return;
      }
      await this.markContentChanged(manager, product);
    });
    return this.findManaged(id);
  }

  async updateStatus(
    id: string,
    userId: string,
    input: UpdateProductStatusInput,
    shopId?: string,
  ): Promise<ProductView> {
    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneOrFail(Product, {
        where: { id, ...(shopId && { shopId }) },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        ![ProductStatus.ACTIVE, ProductStatus.HIDDEN].includes(product.status)
      ) {
        throw new ConflictException(
          'Only an approved listing can be hidden or reactivated',
        );
      }
      if (input.status === ProductStatus.ACTIVE)
        await this.moderationService.validateForPublication(manager, product);
      product.status = input.status;
      await manager.save(Product, product);
    });
    return this.findManaged(id);
  }

  assertEditable(product: Product): void {
    const productIsNotEditable = [
      ProductStatus.HELD,
      ProductStatus.SOLD,
      ProductStatus.SUSPENDED,
      ProductStatus.PENDING_REVIEW,
    ].includes(product.status);
    if (productIsNotEditable) {
      throw new ConflictException(
        'This product cannot be edited in its current state',
      );
    }
  }

  async markContentChanged(
    manager: EntityManager,
    product: Product,
  ): Promise<void> {
    this.assertEditable(product);
    await manager.update(
      ProductModeration,
      { productId: product.id },
      { reason: null },
    );
    product.status = ProductStatus.DRAFT;
    await manager.save(Product, product);
  }
}
