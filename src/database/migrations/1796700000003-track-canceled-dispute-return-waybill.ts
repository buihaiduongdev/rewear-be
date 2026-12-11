import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TrackCanceledDisputeReturnWaybill1796700000003 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE IF EXISTS dispute_returns
        ADD COLUMN IF NOT EXISTS "ghnCanceledWaybillCode" text
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE IF EXISTS dispute_returns
        DROP COLUMN IF EXISTS "ghnCanceledWaybillCode"
    `);
  }
}
