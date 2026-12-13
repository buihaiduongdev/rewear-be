import {
  type MigrationInterface,
  type QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddCodReceiptEvidenceImage1796976000003 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    if (
      !(await queryRunner.hasTable('cod_receipts')) ||
      !(await queryRunner.hasTable('media'))
    )
      return;
    if (!(await queryRunner.hasColumn('cod_receipts', 'evidenceMediaId'))) {
      await queryRunner.addColumn(
        'cod_receipts',
        new TableColumn({
          name: 'evidenceMediaId',
          type: 'uuid',
          isNullable: true,
        }),
      );
    }
    const table = await queryRunner.getTable('cod_receipts');
    if (
      !table?.foreignKeys.some(
        (key) => key.name === 'FK_cod_receipts_evidence_media',
      )
    ) {
      await queryRunner.createForeignKey(
        'cod_receipts',
        new TableForeignKey({
          name: 'FK_cod_receipts_evidence_media',
          columnNames: ['evidenceMediaId'],
          referencedTableName: 'media',
          referencedColumnNames: ['id'],
          onDelete: 'RESTRICT',
        }),
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasColumn('cod_receipts', 'evidenceMediaId')))
      return;
    const [row] = await queryRunner.query(
      'SELECT EXISTS (SELECT 1 FROM "cod_receipts" WHERE "evidenceMediaId" IS NOT NULL) AS attached',
    );
    if (row.attached)
      throw new Error(
        'Preserve attached COD receipt evidence before reverting this migration.',
      );
    const table = await queryRunner.getTable('cod_receipts');
    const key = table?.foreignKeys.find(
      (item) => item.name === 'FK_cod_receipts_evidence_media',
    );
    if (key) await queryRunner.dropForeignKey('cod_receipts', key);
    await queryRunner.dropColumn('cod_receipts', 'evidenceMediaId');
  }
}
