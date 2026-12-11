import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TrackDisputeReturnBooking1796700000001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE IF EXISTS dispute_returns
        ADD COLUMN IF NOT EXISTS "ghnBookingShopId" integer,
        ADD COLUMN IF NOT EXISTS "labelIssuedBy" uuid
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE IF EXISTS dispute_returns
        DROP COLUMN IF EXISTS "ghnBookingShopId",
        DROP COLUMN IF EXISTS "labelIssuedBy"
    `);
  }
}
