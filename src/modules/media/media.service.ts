import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EntityManager, In, Repository } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';

import { Media } from './entities';
import { MediaType } from './enums';

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(Media) private readonly media: Repository<Media>,
    private readonly storage: StorageService,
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
    const ticketInput = {
      keyPrefix: `uploads/${userId}`,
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
    return { ...ticket, id: media.id };
  }

  async verifyMedia(
    manager: EntityManager,
    userId: string,
    mediaId: string,
    visibility: 'public' | 'private' = 'public',
  ) {
    const media = await manager.findOne(Media, {
      where: { id: mediaId },
      lock: { mode: 'pessimistic_write' },
    });
    this.assertAttachable(media, userId, visibility);
    media.isAttached = true;
    return manager.save(media);
  }

  async verifyMedias(
    manager: EntityManager,
    userId: string,
    mediaIds: string[],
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
      this.assertAttachable(media, userId, visibility);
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
  }
}
