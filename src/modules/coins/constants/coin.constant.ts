export const COIN_TRANSACTION_TYPE = {
  DEBIT: 'DEBIT',
  REWARD: 'REWARD',
  REFUND: 'REFUND',
} as const;

export type CoinTransactionType =
  (typeof COIN_TRANSACTION_TYPE)[keyof typeof COIN_TRANSACTION_TYPE];

export const COIN_POLICY = {
  SUBTOTAL_LIMIT_DIVISOR: 10,
  PURCHASE_REWARD_DIVISOR: 200,
} as const;
