import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RecordCodReceipts1796700000002 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cod_receipts" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        "orderId" uuid NOT NULL REFERENCES "orders"("id") ON DELETE RESTRICT,
        "actorId" uuid NOT NULL,
        "cashAmount" integer NOT NULL,
        "feeDeducted" integer NOT NULL,
        "bankReference" varchar(200) NOT NULL,
        "evidence" text NOT NULL,
        CONSTRAINT "CHK_cod_receipts_amounts"
          CHECK ("cashAmount" > 0 AND "feeDeducted" >= 0)
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_cod_receipts_order_reference"
      ON "cod_receipts" ("orderId", "bankReference")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'LOCK TABLE "cod_receipts" IN ACCESS EXCLUSIVE MODE',
    );
    const [result] = await queryRunner.query(
      'SELECT EXISTS (SELECT 1 FROM "cod_receipts") AS "hasReceipts"',
    );
    if (result.hasReceipts)
      throw new Error('Export and reconcile COD receipts before rollback');
    await queryRunner.query('DROP TABLE "cod_receipts"');
  }
}
