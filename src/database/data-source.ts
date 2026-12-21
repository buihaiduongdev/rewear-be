import path from 'node:path';

import * as dotenv from 'dotenv';
import { DataSource, DataSourceOptions } from 'typeorm';

import { databaseConfig } from '@/modules/config/configs';

import { RenameUserAddressLine1796000000000 } from './migrations/1796000000000-rename-user-address-line';
import { TrackDisputeReturnBooking1796700000001 } from './migrations/1796700000001-track-dispute-return-booking';
import { RecordCodReceipts1796700000002 } from './migrations/1796700000002-record-cod-receipts';
import { TrackCanceledDisputeReturnWaybill1796700000003 } from './migrations/1796700000003-track-canceled-dispute-return-waybill';
import { RecordRefundedCoins1796976000000 } from './migrations/1796976000000-record-refunded-coins';
import { AllowNullDeliveryVerificationActor1796976000001 } from './migrations/1796976000001-allow-null-delivery-verification-actor';
import { SplitDisputeCasesByItem1796976000002 } from './migrations/1796976000002-split-dispute-cases-by-item';
import { AddCodReceiptEvidenceImage1796976000003 } from './migrations/1796976000003-add-cod-receipt-evidence-image';

process.env.TZ = 'UTC';

dotenv.config();

export const dbOptions: DataSourceOptions = {
  ...databaseConfig(),
  entities: [path.join(__dirname, '..', 'modules', '**', '*.entity.{js,ts}')],
  migrations: [
    RenameUserAddressLine1796000000000,
    TrackDisputeReturnBooking1796700000001,
    RecordCodReceipts1796700000002,
    TrackCanceledDisputeReturnWaybill1796700000003,
    RecordRefundedCoins1796976000000,
    AllowNullDeliveryVerificationActor1796976000001,
    SplitDisputeCasesByItem1796976000002,
    AddCodReceiptEvidenceImage1796976000003,
  ],
  migrationsRun: true,
  synchronize: true,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
};

export const AppDataSource = new DataSource(dbOptions);
