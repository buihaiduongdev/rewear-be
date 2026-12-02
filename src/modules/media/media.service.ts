import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EntityManager, In, Repository } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';
import { ConfigService } from '@/modules/config';

import { SUPPORTED_IMAGE_EXTENSIONS } from './constants';
import { Media } from './entities';
import { MediaType } from './enums';

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(Media) private readonly media: Repository<Media>,
    private readonly storage: StorageService,
    private readonly config: ConfigService,
  ) {}

  async createUploadTicket(
    userId: string,
    input: {
      mimeType: string;
      sizeBytes: number;
      visibility?: 'public' | 'private';
    },
  ) {
    const mimeType = input.mimeType.toLowerCase();
    const visibility = input.visibility ?? 'public';
    const videoExtensions: Record<string, string> = {
      'video/mp4': 'mp4',
      'video/webm': 'webm',
    };
    const extension = Object.hasOwn(SUPPORTED_IMAGE_EXTENSIONS, mimeType)
      ? SUPPORTED_IMAGE_EXTENSIONS[mimeType]
      : Object.hasOwn(videoExtensions, mimeType)
        ? videoExtensions[mimeType]
        : undefined;
    if (!extension) throw new BadRequestException('Unsupported media type');
    if (
      mimeType.startsWith('image/') &&
      (!this.config.storage.allowedTypes.includes(mimeType) ||
        input.sizeBytes > this.config.storage.maxSizeBytes)
    )
      throw new BadRequestException('Unsupported image type or size');
    if (input.sizeBytes > 100 * 1024 * 1024)
      throw new BadRequestException('Media exceeds the maximum allowed size');
    const ticketInput = {
      keyPrefix: `uploads/${userId}`,
      extension,
      contentType: mimeType,
      sizeBytes: input.sizeBytes,
    };
    const ticket = await this.storage.createUploadTicket(
      ticketInput,
      visibility,
    );
    const media = await this.media.save(
      this.media.create({
        uploadedById: userId,
        storageKey: ticket.key,
        visibility,
        mediaType: mimeType.startsWith('video/')
          ? MediaType.VIDEO
          : MediaType.IMAGE,
        mimeType,
        sizeBytes: input.sizeBytes,
        retiredAt: null,
        isAttached: false,
      }),
    );
    return { ...ticket, mediaId: media.id };
  }

  async verifyMedia(
    manager: EntityManager,
    userId: string,
    mediaId: string,
    maxBytes?: number,
    visibility: 'public' | 'private' = 'public',
  ) {
    const media = await manager.findOne(Media, {
      where: { id: mediaId },
      lock: { mode: 'pessimistic_write' },
    });
    this.assertAttachable(media, userId, visibility, maxBytes);
    media.isAttached = true;
    return manager.save(media);
  }

  async verifyMedias(
    manager: EntityManager,
    userId: string,
    mediaIds: string[],
    maxBytes?: number,
    visibility: 'public' | 'private' = 'public',
  ) {
    if (!mediaIds.length) return [];
    const uniqueIds = [...new Set(mediaIds)];
    const rows = await manager.find(Media, {
      where: { id: In(uniqueIds) },
      lock: { mode: 'pessimistic_write' },
    });
    const byId = new Map(rows.map((m) => [m.id, m]));
    const ordered = mediaIds.map((id) => {
      const media = byId.get(id);
      this.assertAttachable(media, userId, visibility, maxBytes);
      return media;
    });
    await manager.update(Media, { id: In(uniqueIds) }, { isAttached: true });
    return ordered;
  }

  async replaceImages(
    manager: EntityManager,
    userId: string,
    mediaIds: string[],
    currentMedia: Media[],
    visibility: 'public' | 'private' = 'public',
  ) {
    const currentIds = currentMedia.map((media) => media.id);
    const added = await this.verifyMedias(
      manager,
      userId,
      mediaIds.filter((id) => !currentIds.includes(id)),
      undefined,
      visibility,
    );
    if (added.some((media) => media.mediaType !== MediaType.IMAGE))
      throw new BadRequestException('Media must be an image');
    const removedIds = currentIds.filter((id) => !mediaIds.includes(id));
    if (removedIds.length)
      await manager.update(
        Media,
        { id: In(removedIds) },
        {
          isAttached: false,
          retiredAt: new Date(),
        },
      );
    const media = [...currentMedia, ...added];
    return mediaIds.map((id) => media.find((item) => item.id === id)!);
  }

  private assertAttachable(
    media: Media | null | undefined,
    userId: string,
    visibility: 'public' | 'private',
    maxBytes?: number,
  ): asserts media is Media {
    if (
      !media ||
      media.uploadedById !== userId ||
      media.retiredAt ||
      media.isAttached ||
      media.visibility !== visibility
    ) {
      throw new NotFoundException(
        'Upload ticket not found or already attached',
      );
    }
    if (maxBytes !== undefined && media.sizeBytes > maxBytes) {
      throw new BadRequestException('Image exceeds the maximum allowed size');
    }
  }
}
