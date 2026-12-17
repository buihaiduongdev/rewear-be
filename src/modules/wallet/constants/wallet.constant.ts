export const WALLET_TRANSACTION_TYPE = {
  CREDIT: 'CREDIT',
  DEBIT: 'DEBIT',
} as const;

export type WalletTransactionType =
  (typeof WALLET_TRANSACTION_TYPE)[keyof typeof WALLET_TRANSACTION_TYPE];

export const WALLET_CREDIT_REASON = {
  ORDER_CANCELLED: 'ORDER_CANCELLED',
  LATE_PAYMENT_REFUND: 'LATE_PAYMENT_REFUND',
} as const;
