import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RecordRefundedCoins1796976000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE IF EXISTS "wallet_credits"
        DROP CONSTRAINT IF EXISTS "CHK_wallet_credit_coin_nonnegative",
        ADD COLUMN IF NOT EXISTS "coinAmount" integer NOT NULL DEFAULT 0,
        ADD CONSTRAINT "CHK_wallet_credit_coin_nonnegative" CHECK ("coinAmount" >= 0)
    `);
    await queryRunner.query(`
      ALTER TABLE IF EXISTS "dispute_refund_credits"
        DROP CONSTRAINT IF EXISTS "CHK_dispute_refund_coin_amount",
        ADD COLUMN IF NOT EXISTS "coinAmount" integer NOT NULL DEFAULT 0,
        ADD CONSTRAINT "CHK_dispute_refund_coin_amount"
          CHECK ("coinAmount" >= 0 AND "coinAmount" <= "amount")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['dispute_refund_credits', 'wallet_credits']) {
      if (!(await queryRunner.hasTable(table))) continue;
      const [row] = await queryRunner.query(
        `SELECT EXISTS (SELECT 1 FROM "${table}" WHERE "coinAmount" > 0) AS "hasRefunds"`,
      );
      if (row.hasRefunds)
        throw new Error('Reconcile recorded coin refunds before rollback');
    }
    await queryRunner.query(`
      ALTER TABLE IF EXISTS "dispute_refund_credits" DROP COLUMN IF EXISTS "coinAmount"
    `);
    await queryRunner.query(`
      ALTER TABLE IF EXISTS "wallet_credits" DROP COLUMN IF EXISTS "coinAmount"
    `);
  }
}
