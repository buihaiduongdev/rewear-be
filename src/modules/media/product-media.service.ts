import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, EntityManager } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';
import { Product } from '@/modules/product/entities';
import { ProductEvent, ProductStatus } from '@/modules/product/enums';
import { transitionProduct } from '@/modules/product/machines/product.machine';
import { ProductService } from '@/modules/product/product.service';

import { MAX_PRODUCT_MEDIA } from './constants';
import { ProductMedia } from './entities';
import { MediaRole, MediaType } from './enums';
import { MediaService } from './media.service';
import {
  type ConfirmMediaUploadInput,
  type ProductMediaView,
  type ReorderMediaInput,
  toProductMediaResponse,
  type UpdateMediaAngleInput,
} from './schemas';

@Injectable()
export class ProductMediaService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly productService: ProductService,
    private readonly storageService: StorageService,
    private readonly uploads: MediaService,
  ) {}

  async findAll(
    productId: string,
    scope?: { shopId?: string },
  ): Promise<ProductMediaView[]> {
    const product = await (scope
      ? this.productService.findOne(productId, scope)
      : this.productService.findOne(productId));
    return (product.media ?? [])
      .slice()
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.createdAt.getTime() - b.createdAt.getTime(),
      )
      .map((link) => toProductMediaResponse(link, this.storageService));
  }

  async updateAngle(
    productId: string,
    mediaId: string,
    input: UpdateMediaAngleInput,
    shopId: string,
  ): Promise<ProductMediaView> {
    return this.dataSource.transaction(async (manager) => {
      const product = await this.lockEditableProduct(
        manager,
        productId,
        shopId,
      );
      const link = await manager.findOneOrFail(ProductMedia, {
        where: {
          productId,
          mediaId,
        },
        relations: { media: true },
      });
      if (link.angle !== input.angle) {
        await this.moveProductToDraft(manager, product);
        link.angle = input.angle;
        await manager.save(link);
      }
      return toProductMediaResponse(link, this.storageService);
    });
  }

  async confirmUpload(
    productId: string,
    currentUserId: string,
    input: ConfirmMediaUploadInput,
    shopId: string,
  ): Promise<ProductMediaView> {
    const link = await this.dataSource.transaction(async (manager) => {
      const product = await this.lockEditableProduct(
        manager,
        productId,
        shopId,
      );
      await this.moveProductToDraft(manager, product);
      const existingCount = await manager.count(ProductMedia, {
        where: { productId },
      });
      if (existingCount >= MAX_PRODUCT_MEDIA) {
        throw new BadRequestException(
          `A product can have at most ${MAX_PRODUCT_MEDIA} images`,
        );
      }

      const media = await this.uploads.verifyMedia(
        manager,
        currentUserId,
        input.mediaId,
      );
      if (media.mediaType !== MediaType.IMAGE)
        throw new BadRequestException('Product media must be an image');
      return manager.save(
        manager.create(ProductMedia, {
          media,
          mediaId: media.id,
          productId,
          role: existingCount === 0 ? MediaRole.COVER : MediaRole.GALLERY,
          sortOrder: existingCount,
          angle: input.angle ?? null,
        }),
      );
    });
    return toProductMediaResponse(link, this.storageService);
  }

  async reorder(
    productId: string,
    input: ReorderMediaInput,
    shopId: string,
  ): Promise<ProductMediaView[]> {
    return this.dataSource.transaction(async (manager) => {
      const product = await this.lockEditableProduct(
        manager,
        productId,
        shopId,
      );
      const links = await this.findProductLinks(manager, productId);
      const byId = new Map(links.map((link) => [link.mediaId, link]));
      if (
        input.mediaIds.length !== links.length ||
        input.mediaIds.some((id) => !byId.has(id))
      ) {
        throw new BadRequestException(
          'mediaIds must contain every product media id exactly once',
        );
      }

      if (links.every((link, index) => link.mediaId === input.mediaIds[index]))
        return links.map((link) =>
          toProductMediaResponse(link, this.storageService),
        );
      await this.moveProductToDraft(manager, product);

      const reordered = input.mediaIds.map((mediaId, index) => {
        const link = byId.get(mediaId)!;
        link.sortOrder = index;
        return link;
      });
      await manager.save(ProductMedia, reordered);
      return reordered.map((link) =>
        toProductMediaResponse(link, this.storageService),
      );
    });
  }

  async setCover(
    productId: string,
    mediaId: string,
    shopId: string,
  ): Promise<ProductMediaView> {
    return this.dataSource.transaction(async (manager) => {
      const product = await this.lockEditableProduct(
        manager,
        productId,
        shopId,
      );
      const links = await this.findProductLinks(manager, productId);
      const target = links.find((link) => link.mediaId === mediaId);
      if (!target) throw new NotFoundException('Product media not found');
      if (target.role === MediaRole.COVER)
        return toProductMediaResponse(target, this.storageService);

      await this.moveProductToDraft(manager, product);
      const currentCover = links.find((link) => link.role === MediaRole.COVER);
      if (currentCover) {
        currentCover.role = MediaRole.GALLERY;
        await manager.save(currentCover);
      }
      target.role = MediaRole.COVER;
      await manager.save(target);
      return toProductMediaResponse(target, this.storageService);
    });
  }

  async delete(
    productId: string,
    mediaId: string,
    shopId: string,
  ): Promise<ProductMediaView[]> {
    const remaining = await this.dataSource.transaction(async (manager) => {
      const product = await this.lockEditableProduct(
        manager,
        productId,
        shopId,
      );
      await this.moveProductToDraft(manager, product);
      const links = await this.findProductLinks(manager, productId);
      const target = links.find((link) => link.mediaId === mediaId);
      if (!target) throw new NotFoundException('Product media not found');

      await manager.remove(target);
      const remaining = links.filter((link) => link.mediaId !== mediaId);
      remaining.forEach((link, index) => {
        link.sortOrder = index;
      });
      const shouldPromoteCover =
        target.role === MediaRole.COVER &&
        remaining.length > 0 &&
        !remaining.some((link) => link.role === MediaRole.COVER);

      if (shouldPromoteCover) {
        remaining[0].role = MediaRole.COVER;
      }

      if (remaining.length > 0) {
        await manager.save(ProductMedia, remaining);
      }

      const otherLinkCount = await manager.count(ProductMedia, {
        where: { mediaId },
      });
      if (otherLinkCount === 0) {
        target.media.isAttached = false;
        target.media.retiredAt = new Date();
        await manager.save(target.media);
      }
      return remaining;
    });

    return remaining.map((link) =>
      toProductMediaResponse(link, this.storageService),
    );
  }

  private findProductLinks(
    manager: EntityManager,
    productId: string,
  ): Promise<ProductMedia[]> {
    return manager.find(ProductMedia, {
      where: { productId },
      relations: { media: true },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  private async lockEditableProduct(
    manager: EntityManager,
    productId: string,
    shopId: string,
  ): Promise<Product> {
    const product = await manager.findOneOrFail(Product, {
      where: { id: productId, shopId },
      lock: { mode: 'pessimistic_write' },
    });
    transitionProduct(
      product.status,
      { type: ProductEvent.EDIT },
      'This product cannot be edited in its current state',
    );
    return product;
  }

  private async moveProductToDraft(
    manager: EntityManager,
    product: Product,
  ): Promise<void> {
    if (product.status !== ProductStatus.DRAFT) {
      product.status = ProductStatus.DRAFT;
      await manager.save(Product, product);
    }
  }
}
