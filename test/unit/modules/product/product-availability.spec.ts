import { CartAvailability } from '@/modules/cart/enums/cart-availability.enum';
import { Product } from '@/modules/product/entities';
import { ProductCondition, ProductStatus } from '@/modules/product/enums';
import { ProductService } from '@/modules/product/product.service';
import { ShopStatus } from '@/modules/shop/enums';

describe('productAvailability', () => {
  const createBaseProduct = (overrides: Partial<Product> = {}): Product =>
    ({
      id: 'prod-1',
      title: 'Vintage Denim Jacket',
      price: 250000,
      condition: ProductCondition.GOOD,
      status: ProductStatus.ACTIVE,
      shopId: 'shop-1',
      shop: { id: 'shop-1', name: 'Vintage Corner', status: ShopStatus.ACTIVE },
      category: { id: 'cat-1', name: 'Jackets', isActive: true },
      ...overrides,
    }) as Product;

  describe('display availability', () => {
    it('returns false for null or undefined product', () => {
      expect(ProductService.evaluateProductAvailability(null)).toBe(
        CartAvailability.UNAVAILABLE,
      );
      expect(ProductService.evaluateProductAvailability(undefined)).toBe(
        CartAvailability.UNAVAILABLE,
      );
    });

    it('rejects non-public statuses (DRAFT, PENDING_REVIEW, SUSPENDED, INACTIVE)', () => {
      const nonPublic = [
        ProductStatus.DRAFT,
        ProductStatus.PENDING_REVIEW,
        ProductStatus.SUSPENDED,
        ProductStatus.INACTIVE,
      ];

      for (const status of nonPublic) {
        const product = createBaseProduct({ status });
        expect(ProductService.evaluateProductAvailability(product)).toBe(
          CartAvailability.UNAVAILABLE,
        );
      }
    });

    it('allows ACTIVE, HELD, SOLD statuses when relations are active', () => {
      for (const status of [
        ProductStatus.ACTIVE,
        ProductStatus.HELD,
        ProductStatus.SOLD,
      ]) {
        const product = createBaseProduct({ status });
        expect(ProductService.evaluateProductAvailability(product)).not.toBe(
          CartAvailability.UNAVAILABLE,
        );
      }
    });

    it('rejects when shop status is not ACTIVE', () => {
      const product = createBaseProduct({
        shop: {
          id: 'shop-1',
          name: 'Shop',
          status: ShopStatus.INACTIVE,
        } as any,
      });
      expect(ProductService.evaluateProductAvailability(product)).toBe(
        CartAvailability.UNAVAILABLE,
      );
    });

    it('rejects when category is inactive', () => {
      const product = createBaseProduct({
        category: { id: 'cat-1', name: 'Cat', isActive: false } as any,
      });
      expect(ProductService.evaluateProductAvailability(product)).toBe(
        CartAvailability.UNAVAILABLE,
      );
    });

    it('returns unavailable when shop or category is missing', () => {
      expect(
        ProductService.evaluateProductAvailability(
          createBaseProduct({ shop: undefined }),
        ),
      ).toBe(CartAvailability.UNAVAILABLE);
      expect(
        ProductService.evaluateProductAvailability(
          createBaseProduct({ category: undefined }),
        ),
      ).toBe(CartAvailability.UNAVAILABLE);
    });
  });

  describe('evaluateProductAvailability', () => {
    it('returns UNAVAILABLE when product is null', () => {
      expect(ProductService.evaluateProductAvailability(null)).toBe(
        CartAvailability.UNAVAILABLE,
      );
    });

    it('returns AVAILABLE for active product with active shop/category', () => {
      const product = createBaseProduct({ status: ProductStatus.ACTIVE });
      expect(ProductService.evaluateProductAvailability(product)).toBe(
        CartAvailability.AVAILABLE,
      );
    });

    it('returns HELD when product status is HELD', () => {
      const product = createBaseProduct({ status: ProductStatus.HELD });
      expect(ProductService.evaluateProductAvailability(product)).toBe(
        CartAvailability.HELD,
      );
    });

    it('returns SOLD when product status is SOLD', () => {
      const product = createBaseProduct({ status: ProductStatus.SOLD });
      expect(ProductService.evaluateProductAvailability(product)).toBe(
        CartAvailability.SOLD,
      );
    });

    it('returns UNAVAILABLE when shop is inactive even if product is ACTIVE', () => {
      const product = createBaseProduct({
        status: ProductStatus.ACTIVE,
        shop: {
          id: 'shop-1',
          name: 'Shop',
          status: ShopStatus.INACTIVE,
        } as any,
      });
      expect(ProductService.evaluateProductAvailability(product)).toBe(
        CartAvailability.UNAVAILABLE,
      );
    });
  });
});
