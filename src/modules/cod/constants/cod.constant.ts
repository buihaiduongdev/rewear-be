import ms from 'ms';

export const COD_FAULT_PARTY = {
  BUYER: 'BUYER',
  SELLER: 'SELLER',
} as const;

export const COD_CANCELLATION_REASON = {
  CHANGE_OF_MIND: 'CHANGE_OF_MIND',
} as const;

export const COD_MAX_ORDER_TOTAL = 50000000;
export const COD_MAX_ACTIVE_ORDERS = 5;
export const COD_MAX_BUYER_CANCELLATIONS = 5;
export const COD_CANCELLATION_WINDOW_MS = ms('48h');
