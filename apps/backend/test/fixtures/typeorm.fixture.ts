import type { Mock } from 'vitest';
import type { ObjectLiteral, Repository } from 'typeorm';

export interface TypeOrmRepositoryMock<T extends ObjectLiteral> {
  save: Mock<(entity: T) => Promise<T>>;
  findOneBy: Mock<(where: Partial<T>) => Promise<T | null>>;
  /** The mock, typed as the TypeORM repository it stands in for. */
  repository: Repository<T>;
}

/** A TypeORM repository with the methods our adapters use mocked. */
export function aTypeOrmRepositoryMock<
  T extends ObjectLiteral,
>(): TypeOrmRepositoryMock<T> {
  const save = vi.fn(async (entity: T) => entity);
  const findOneBy = vi.fn(
    async (_where: Partial<T>): Promise<T | null> => null,
  );
  return {
    save,
    findOneBy,
    repository: { save, findOneBy } as unknown as Repository<T>,
  };
}
