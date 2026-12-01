import type { QueryRunner } from 'typeorm';

import { RenameUserAddressLine1796000000000 } from '@/database/migrations/1796000000000-rename-user-address-line';

describe('address line migration', () => {
  const migration = new RenameUserAddressLine1796000000000();
  function runner(columns: string[], tableExists = true) {
    return {
      hasTable: jest.fn().mockResolvedValue(tableExists),
      hasColumn: jest.fn(async (_table: string, column: string) =>
        columns.includes(column),
      ),
      renameColumn: jest.fn().mockResolvedValue(undefined),
    };
  }

  it('renames the existing populated column instead of adding an empty required column', async () => {
    const query = runner(['addressLine1']);
    await migration.up(query as unknown as QueryRunner);
    expect(query.renameColumn).toHaveBeenCalledWith(
      'user_addresses',
      'addressLine1',
      'addressLine',
    );
  });

  it('does not alter a fresh database or an already upgraded schema', async () => {
    const fresh = runner([], false);
    await migration.up(fresh as unknown as QueryRunner);
    expect(fresh.renameColumn).not.toHaveBeenCalled();
    const current = runner(['addressLine']);
    await migration.up(current as unknown as QueryRunner);
    expect(current.renameColumn).not.toHaveBeenCalled();
  });

  it('does not silently discard either address column in an ambiguous schema', async () => {
    const query = runner(['addressLine1', 'addressLine']);
    await expect(migration.up(query as unknown as QueryRunner)).rejects.toThrow(
      'Both address columns exist',
    );
    expect(query.renameColumn).not.toHaveBeenCalled();
  });

  it('can reverse the column rename without rewriting address values', async () => {
    const query = runner(['addressLine']);
    await migration.down(query as unknown as QueryRunner);
    expect(query.renameColumn).toHaveBeenCalledWith(
      'user_addresses',
      'addressLine',
      'addressLine1',
    );
  });
});
