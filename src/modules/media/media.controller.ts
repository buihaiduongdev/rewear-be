import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentUser, Serialize } from '@/common/decorators';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { User } from '@/modules/user/entities';

import { MediaService } from './media.service';
import {
  type CreateMediaUploadTicketInput,
  createMediaUploadTicketSchema,
  mediaUploadTicketSchema,
} from './schemas';

@ApiTags('Media')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller('media')
export class MediaController {
  constructor(private readonly uploads: MediaService) {}

  @Post('upload-ticket')
  @Serialize(mediaUploadTicketSchema, {
    status: HttpStatus.CREATED,
  })
  ticket(
    @CurrentUser() user: User,
    @Body({ schema: createMediaUploadTicketSchema })
    input: CreateMediaUploadTicketInput,
  ) {
    return this.uploads.createUploadTicket(user.id, input);
  }
}
