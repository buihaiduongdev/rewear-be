// Storage bounds, not configurable business price limits.
export const MAX_SAFE_BALANCE = Number.MAX_SAFE_INTEGER;
export const MAX_VND_AMOUNT = MAX_SAFE_BALANCE;
export const BASIS_POINTS_SCALE = 10000;
export const MONEY_CURRENCY = { VND: 'VND' } as const;

export const bigintTransformer = {
  to: (value: number) => value,
  from: (value: string) => Number(value),
};

export const nullableBigintTransformer = {
  to: (value: number | null) => value,
  from: (value: string | null) =>
    value === null || value === undefined ? null : Number(value),
};
