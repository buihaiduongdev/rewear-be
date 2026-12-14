import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AllowCarrierConfirmedShopRatings1796976000004 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "shop_ratings"
        ALTER COLUMN "deliveryVerificationId" DROP NOT NULL
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "shop_ratings"
        ALTER COLUMN "deliveryVerificationId" SET NOT NULL
    `);
  }
}
