import { ConflictException } from '@nestjs/common';

import z from 'zod';

import { dateTimeSchema } from '@/common/schemas/date-time.schema';

import { COIN_POLICY } from '../constants/coin.constant';

export function allocateCoins(
  rows: { id: string; amount: number }[],
  amount: number,
  cap = true,
): Map<string, number> {
  const total = rows.reduce((sum, row) => sum + BigInt(row.amount), 0n);
  if (
    !Number.isSafeInteger(amount) ||
    amount < 0 ||
    BigInt(amount) >
      (cap ? total / BigInt(COIN_POLICY.SUBTOTAL_LIMIT_DIVISOR) : total)
  )
    throw new ConflictException('Coins exceed item subtotal limit');
  const parts = rows.map((row) => ({
    id: row.id,
    value: total ? (BigInt(amount) * BigInt(row.amount)) / total : 0n,
    remainder: total ? (BigInt(amount) * BigInt(row.amount)) % total : 0n,
  }));
  let left = BigInt(amount) - parts.reduce((sum, row) => sum + row.value, 0n);
  parts.sort((a, b) =>
    a.remainder === b.remainder
      ? a.id.localeCompare(b.id)
      : a.remainder > b.remainder
        ? -1
        : 1,
  );
  for (const row of parts) {
    if (left <= 0n) break;
    row.value++;
    left--;
  }
  return new Map(parts.map((row) => [row.id, Number(row.value)]));
}

export const coinHistoryQuerySchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(100000).default(0),
});

export const coinBalanceViewSchema = z.object({
  balance: z.number().int().nonnegative(),
});

const coinHistoryEntrySchema = z.object({
  id: z.uuid(),
  orderId: z.uuid().nullable(),
  amount: z.number().int().positive(),
  createdAt: dateTimeSchema,
});

export const coinHistoryViewSchema = z.object({
  rewards: z.array(coinHistoryEntrySchema),
  debits: z.array(coinHistoryEntrySchema),
  refunds: z.array(coinHistoryEntrySchema),
  orderCodes: z.record(z.string(), z.string()).optional(),
});

export type CoinHistoryQueryInput = z.infer<typeof coinHistoryQuerySchema>;
export type CoinBalanceView = z.input<typeof coinBalanceViewSchema>;
export type CoinHistoryView = z.input<typeof coinHistoryViewSchema>;

export type CoinCheckout = {
  id: string;
  buyerId: string;
  expiresAt: Date | null;
  coinDiscount: number;
  status?: string;
  subtotal?: number;
};

export type CoinOrder = {
  id: string;
  buyerId: string;
  coinDiscount?: number;
  subtotal?: number;
};
