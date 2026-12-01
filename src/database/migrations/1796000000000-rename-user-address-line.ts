import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameUserAddressLine1796000000000 implements MigrationInterface {
  up(queryRunner: QueryRunner): Promise<void> {
    return this.rename(queryRunner, 'addressLine1', 'addressLine');
  }

  down(queryRunner: QueryRunner): Promise<void> {
    return this.rename(queryRunner, 'addressLine', 'addressLine1');
  }

  private async rename(
    queryRunner: QueryRunner,
    source: string,
    target: string,
  ): Promise<void> {
    const table = 'user_addresses';
    if (!(await queryRunner.hasTable(table))) return;
    const sourceExists = await queryRunner.hasColumn(table, source);
    const targetExists = await queryRunner.hasColumn(table, target);
    if (sourceExists && targetExists) {
      throw new Error(
        'Both address columns exist; preserve and reconcile their data before migrating',
      );
    }
    if (sourceExists) await queryRunner.renameColumn(table, source, target);
  }
}
