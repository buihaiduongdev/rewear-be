import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { DataSource, In, LessThanOrEqual } from 'typeorm';

import {
  PAYMENT_ATTEMPT_STATE,
  PAYMENT_RECONCILIATION_BATCH_SIZE,
  PAYMENT_WORKER_INTERVAL_MS,
} from './constants/payment.constant';
import { PaymentAttempt } from './entities';
import { PaymentService } from './payment.service';

@Injectable()
export class PaymentWorker {
  private readonly logger = new Logger(PaymentWorker.name);
  private running = false;

  constructor(
    private readonly db: DataSource,
    private readonly paymentService: PaymentService,
  ) {}

  @Interval(PAYMENT_WORKER_INTERVAL_MS)
  async run() {
    if (this.running) return;
    this.running = true;
    try {
      const [{ now }] = await this.db.query('SELECT clock_timestamp() AS now');
      const due = new Date(now);
      const attempts = await this.db.getRepository(PaymentAttempt).find({
        where: {
          state: In([
            PAYMENT_ATTEMPT_STATE.CREATING,
            PAYMENT_ATTEMPT_STATE.PENDING,
            PAYMENT_ATTEMPT_STATE.UNKNOWN,
          ]),
          nextQueryAt: LessThanOrEqual(due),
        },
        order: { nextQueryAt: 'ASC' },
        take: PAYMENT_RECONCILIATION_BATCH_SIZE,
      });
      await Promise.all(
        attempts.map(async (attempt) => {
          try {
            await this.paymentService.queryAttempt(attempt.id);
          } catch {
            this.logger.warn({
              paymentId: attempt.id,
              message: 'Payment requires reconciliation',
            });
          }
        }),
      );
    } catch {
      this.logger.error('Payment reconciliation scan failed; retry required');
    } finally {
      this.running = false;
    }
  }
}
