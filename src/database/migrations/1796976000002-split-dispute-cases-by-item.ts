import type { MigrationInterface, QueryRunner } from 'typeorm';

export class SplitDisputeCasesByItem1796976000002 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const cases = await queryRunner.getTable('dispute_cases');
    const issues = await queryRunner.getTable('dispute_issues');
    if (!cases || !issues) return;

    for (const index of cases.indices) {
      if (index.isUnique && index.columnNames.join(',') === 'orderId')
        await queryRunner.dropIndex(cases, index);
    }
    for (const index of issues.indices) {
      if (index.isUnique && index.columnNames.join(',') === 'caseId,productId')
        await queryRunner.dropIndex(issues, index);
    }

    await queryRunner.query(`
      WITH ranked AS (
        SELECT i.id, i."caseId", i."createdAt", i.status,
          row_number() OVER (
            PARTITION BY i."caseId" ORDER BY i."createdAt", i.id
          ) AS position
        FROM "dispute_issues" i
      ), split AS MATERIALIZED (
        SELECT ranked.*, gen_random_uuid() AS "newCaseId"
        FROM ranked WHERE position > 1
      ), inserted AS (
        INSERT INTO "dispute_cases"
          (id, "orderId", "buyerId", "shopId", "previousOrderStatus", state, "createdAt", "updatedAt")
        SELECT s."newCaseId", c."orderId", c."buyerId", c."shopId", c."previousOrderStatus",
          CASE WHEN s.status IN ('RESOLVED_NO_REFUND', 'RESOLVED_REFUND') THEN 'CLOSED' ELSE 'OPEN' END,
          s."createdAt", c."updatedAt"
        FROM split s JOIN "dispute_cases" c ON c.id = s."caseId"
        RETURNING id
      )
      UPDATE "dispute_issues" i SET "caseId" = inserted.id
      FROM split s JOIN inserted ON inserted.id = s."newCaseId"
      WHERE i.id = s.id
    `);
    await queryRunner.query(`
      UPDATE "dispute_cases" c SET state =
        CASE WHEN i.status IN ('RESOLVED_NO_REFUND', 'RESOLVED_REFUND') THEN 'CLOSED' ELSE 'OPEN' END
      FROM "dispute_issues" i WHERE i."caseId" = c.id
        AND c.state IS DISTINCT FROM
          CASE WHEN i.status IN ('RESOLVED_NO_REFUND', 'RESOLVED_REFUND') THEN 'CLOSED' ELSE 'OPEN' END
    `);
    await queryRunner.query(
      'CREATE INDEX IF NOT EXISTS "IDX_dispute_cases_order_id" ON "dispute_cases" ("orderId")',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX IF NOT EXISTS "UQ_dispute_issues_case_id" ON "dispute_issues" ("caseId")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('dispute_cases'))) return;
    const ordersWithMultipleCases = await queryRunner.query(`
      SELECT 1 FROM "dispute_cases" GROUP BY "orderId" HAVING count(*) > 1 LIMIT 1
    `);
    if (ordersWithMultipleCases.length) {
      throw new Error(
        'Reverting would discard case identities for orders with multiple disputes.',
      );
    }
    await queryRunner.query('DROP INDEX IF EXISTS "UQ_dispute_issues_case_id"');
    await queryRunner.query(
      'DROP INDEX IF EXISTS "IDX_dispute_cases_order_id"',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX IF NOT EXISTS "UQ_dispute_cases_order_id_legacy" ON "dispute_cases" ("orderId")',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX IF NOT EXISTS "UQ_dispute_issues_case_product_legacy" ON "dispute_issues" ("caseId", "productId")',
    );
  }
}
