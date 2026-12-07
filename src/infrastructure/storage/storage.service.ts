import { BadRequestException, Inject, Injectable } from '@nestjs/common';

import { ConfigService } from '@/modules/config';

import { STORAGE_PROVIDER } from './storage.interface';
import type {
  CreateUploadTicketInput,
  IStorageProvider,
  SignedDownload,
  StorageVisibility,
  UploadTicket,
} from './storage.interface';

@Injectable()
export class StorageService {
  constructor(
    @Inject(STORAGE_PROVIDER)
    private readonly provider: IStorageProvider,
    private readonly config: ConfigService,
  ) {}

  createUploadTicket(
    input: CreateUploadTicketInput,
    visibility: StorageVisibility = 'public',
  ): Promise<UploadTicket> {
    if (!Number.isInteger(input.sizeBytes) || input.sizeBytes <= 0)
      throw new BadRequestException('Invalid file size');

    const contentType = input.contentType.toLowerCase();
    if (contentType.startsWith('image/')) {
      if (
        !this.config.storage.allowedTypes.includes(contentType) ||
        input.sizeBytes > this.config.storage.maxSizeBytes
      ) {
        throw new BadRequestException('Unsupported image type or size');
      }
    } else if (contentType === 'video/mp4' || contentType === 'video/webm') {
      if (input.sizeBytes > 100 * 1024 * 1024) {
        throw new BadRequestException('Media exceeds the maximum allowed size');
      }
    } else {
      throw new BadRequestException('Unsupported media type');
    }
    return this.provider.createUploadTicket(
      { ...input, contentType },
      visibility,
    );
  }

  createDownloadUrl(key: string): Promise<SignedDownload> {
    return this.provider.createDownloadUrl(key);
  }

  getPublicUrl(key: string): string {
    return this.provider.getPublicUrl(key);
  }

  delete(key: string, visibility: StorageVisibility = 'public'): Promise<void> {
    return this.provider.delete(key, visibility);
  }
}
