import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AllowCarrierDeliveryVerification1796700000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE IF EXISTS order_delivery_verifications ALTER COLUMN "actorId" DROP NOT NULL',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE IF EXISTS order_delivery_verifications ALTER COLUMN "actorId" SET NOT NULL',
    );
  }
}
