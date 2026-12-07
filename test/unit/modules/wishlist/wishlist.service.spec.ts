import type { DataSource, Repository } from 'typeorm';

import { CartAvailability } from '@/modules/cart/enums/cart-availability.enum';
import { MediaRole } from '@/modules/media/enums';
import { Product } from '@/modules/product/entities';
import { ProductCondition, ProductStatus } from '@/modules/product/enums';
import { WishlistItem } from '@/modules/wishlist/entities';
import { WishlistService } from '@/modules/wishlist/wishlist.service';

describe('WishlistService', () => {
  const userId = '11111111-1111-1111-1111-111111111111';
  const productId = '22222222-2222-2222-2222-222222222222';

  const mockWishlistRepo: jest.Mocked<
    Pick<Repository<WishlistItem>, 'find' | 'delete'>
  > = {
    find: jest.fn(),
    delete: jest.fn(),
  };

  const mockProductRepo: jest.Mocked<
    Pick<Repository<Product>, 'findOneByOrFail'>
  > = {
    findOneByOrFail: jest.fn(),
  };

  const mockQueryBuilder = {
    insert: jest.fn().mockReturnThis(),
    into: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    orIgnore: jest.fn().mockReturnThis(),
    execute: jest.fn().mockResolvedValue({}),
  };

  const mockDataSource = {
    getRepository: jest.fn((entity) => {
      if (entity === WishlistItem) return mockWishlistRepo;
      if (entity === Product) return mockProductRepo;
      throw new Error(`Unexpected entity: ${entity}`);
    }),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  } as unknown as DataSource;

  let service: WishlistService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new WishlistService(mockDataSource, {
      getPublicUrl: (key: string) => `https://public.test/${key}`,
    } as never);
  });

  describe('findMine', () => {
    it('returns empty list when user has no wishlist items', async () => {
      mockWishlistRepo.find.mockResolvedValueOnce([]);

      const result = await service.findMine(userId);

      expect(result).toEqual({ items: [], totalCount: 0 });
      expect(mockWishlistRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId } }),
      );
    });

    it('returns formatted wishlist items with availability and cover image', async () => {
      const mockProduct = {
        id: productId,
        title: 'Áo khoác dạ',
        price: 250000,
        condition: ProductCondition.GOOD,
        status: ProductStatus.ACTIVE,
        size: 'L',
        color: 'Beige',
        shop: { id: 'shop-1', name: 'Vintage Shop', status: 'ACTIVE' },
        category: { id: 'category-1', isActive: true },
        media: [
          {
            role: MediaRole.COVER,
            media: { storageKey: 'cover.jpg' },
          },
        ],
      } as unknown as Product;

      const mockWishlistItem = {
        id: 'item-1',
        userId,
        productId,
        product: mockProduct,
        createdAt: new Date('2026-03-01T00:00:00Z'),
      } as WishlistItem;

      mockWishlistRepo.find.mockResolvedValueOnce([mockWishlistItem]);

      const result = await service.findMine(userId);

      expect(result.totalCount).toBe(1);
      expect(result.items[0]).toEqual({
        id: 'item-1',
        productId,
        addedAt: mockWishlistItem.createdAt,
        availability: CartAvailability.AVAILABLE,
        product: {
          id: productId,
          title: 'Áo khoác dạ',
          price: 250000,
          condition: ProductCondition.GOOD,
          size: 'L',
          color: 'Beige',
          coverUrl: 'https://public.test/cover.jpg',
          shop: { id: 'shop-1', name: 'Vintage Shop', logoUrl: null },
        },
      });
    });
  });

  describe('add', () => {
    it('adds product to wishlist', async () => {
      mockProductRepo.findOneByOrFail.mockResolvedValueOnce({
        id: productId,
      } as Product);

      await expect(service.add(userId, productId)).resolves.toBeUndefined();

      expect(mockProductRepo.findOneByOrFail).toHaveBeenCalledWith({
        id: productId,
      });
      expect(mockQueryBuilder.insert).toHaveBeenCalled();
    });

    it('throws when product does not exist', async () => {
      mockProductRepo.findOneByOrFail.mockRejectedValueOnce(
        new Error('Entity not found'),
      );

      await expect(service.add(userId, productId)).rejects.toThrow(
        'Entity not found',
      );
    });
  });

  describe('remove', () => {
    it('removes item from wishlist', async () => {
      mockWishlistRepo.delete.mockResolvedValueOnce({ raw: [], affected: 1 });

      await expect(service.remove(userId, productId)).resolves.toBeUndefined();

      expect(mockWishlistRepo.delete).toHaveBeenCalledWith({
        userId,
        productId,
      });
    });
  });
});
