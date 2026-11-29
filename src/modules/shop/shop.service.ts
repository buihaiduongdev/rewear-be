import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { DataSource, In, MoreThan, Repository } from 'typeorm';

import { handleDatabaseConstraint } from '@/common/utils/database-constraint.util';
import { StorageService } from '@/infrastructure/storage';
import { ShopMemberRoleAssignment } from '@/modules/authorization/entities/shop-member-role-assignment.entity';
import { ShopRole } from '@/modules/authorization/entities/shop-role.entity';
import { ShopRoleService } from '@/modules/authorization/shop-role.service';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { MediaService } from '@/modules/media/media.service';
import { User } from '@/modules/user/entities';

import {
  publicIdentitySaleState,
  SHOP_APPLICATION_STATE,
} from './applications/constants/shop-application.constant';
import { ShopApplication } from './applications/entities';
import { Shop, ShopMember } from './entities';
import { ShopFollow } from './entities/shop-follow.entity';
import { ShopInvitation } from './entities/shop-invitation.entity';
import { ShopMemberRole, ShopStatus } from './enums';
import { ShopInvitationStatus } from './enums/shop-invitation-status.enum';
import type { ShopFollowQuery } from './schemas/shop.schema';
import type {
  CreateShopInput,
  InviteShopMemberInput,
  UpdateShopInput,
} from './schemas/shop.schema';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(ShopMember)
    private readonly shopMemberRepository: Repository<ShopMember>,
    private readonly dataSource: DataSource,
    private readonly shopRoleService: ShopRoleService,
    private readonly mediaService: MediaService,
    private readonly storageService: StorageService,
    private readonly outboxService: OutboxService,
  ) {}

  async follow(userId: string, shopId: string) {
    const manager = this.dataSource.manager;
    const existing = await manager.findOneBy(ShopFollow, { userId, shopId });
    if (existing) {
      return { shopId, following: true, followedAt: existing.createdAt };
    }
    await manager.findOneByOrFail(Shop, {
      id: shopId,
      status: ShopStatus.ACTIVE,
    });
    await manager
      .createQueryBuilder()
      .insert()
      .into(ShopFollow)
      .values({ userId, shopId })
      .orIgnore()
      .execute();
    const row = await manager.findOneByOrFail(ShopFollow, { userId, shopId });
    return { shopId, following: true, followedAt: row.createdAt };
  }

  async unfollow(userId: string, shopId: string) {
    await this.dataSource.manager.delete(ShopFollow, { userId, shopId });
    return { shopId, following: false, followedAt: null };
  }

  async followState(userId: string, shopId: string) {
    const manager = this.dataSource.manager;
    const row = await manager.findOneBy(ShopFollow, { userId, shopId });
    if (!row) {
      await manager.findOneByOrFail(Shop, {
        id: shopId,
        status: ShopStatus.ACTIVE,
      });
    }
    return { shopId, following: !!row, followedAt: row?.createdAt ?? null };
  }

  async listFollowedShops(userId: string, input: ShopFollowQuery) {
    const [rows, totalCount] = await this.dataSource.manager.findAndCount(
      ShopFollow,
      {
        where: { userId },
        relations: { shop: true },
        order: { createdAt: 'DESC', id: 'DESC' },
        take: input.limit,
        skip: input.offset,
      },
    );
    return {
      items: rows.map((row) => ({
        shopId: row.shopId,
        followedAt: row.createdAt,
        shop: {
          id: row.shop.id,
          name: row.shop.name,
          status: row.shop.status,
        },
      })),
      totalCount,
      ...input,
    };
  }

  private toView(shop: Shop) {
    return {
      ...shop,
      logoUrl:
        shop.logoMedia && !shop.logoMedia.retiredAt
          ? this.storageService.getPublicUrl(shop.logoMedia.storageKey)
          : null,
    };
  }

  async findAll() {
    const rows = await this.shopRepository.find({
      where: { status: ShopStatus.ACTIVE },
      order: { createdAt: 'DESC' },
      relations: { logoMedia: true },
    });
    return rows.map((row) => ({
      ...this.toView(row),
      ...publicIdentitySaleState(row),
    }));
  }

  async findOne(id: string) {
    const row = await this.shopRepository.findOneOrFail({
      where: { id, status: ShopStatus.ACTIVE },
      relations: { logoMedia: true },
    });
    return { ...this.toView(row), ...publicIdentitySaleState(row) };
  }

  create(userId: string, input: CreateShopInput) {
    return this.dataSource.transaction(async (manager) => {
      const logo = input.logoMediaId
        ? await this.mediaService.verifyMedia(
            manager,
            userId,
            input.logoMediaId,
            5 * 1024 * 1024,
          )
        : null;
      if (logo && logo.mediaType !== MediaType.IMAGE)
        throw new BadRequestException('Shop logo must be an image');
      const shop = await manager.save(
        Shop,
        manager.create(Shop, {
          name: input.name,
          description: input.description || null,
          logoMediaId: logo?.id ?? null,
          status: ShopStatus.PENDING,
          onboardingRequired: true,
          approvedAt: null,
        }),
      );
      try {
        await manager.save(
          ShopMember,
          manager.create(ShopMember, {
            shopId: shop.id,
            userId,
            memberRole: ShopMemberRole.OWNER,
          }),
        );
      } catch (error) {
        handleDatabaseConstraint(error, {
          UQ_shop_members_user: 'User already belongs to a shop',
        });
      }
      await this.shopRoleService.initializeDefaultRoles(shop.id, manager);
      return this.toView({ ...shop, logoMedia: logo });
    });
  }

  async update(shopId: string, currentUserId: string, input: UpdateShopInput) {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Shop);
      const shop = await repository.findOneOrFail({
        where: { id: shopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        input.status !== undefined &&
        shop.onboardingRequired &&
        !shop.approvedAt
      )
        throw new ForbiddenException(
          'Shop application approval is required before changing availability',
        );
      const editsProfile =
        input.name !== undefined ||
        input.description !== undefined ||
        input.logoMediaId !== undefined;
      if (
        editsProfile &&
        (await manager.existsBy(ShopApplication, {
          shopId,
          state: SHOP_APPLICATION_STATE.SUBMITTED,
        }))
      )
        throw new ConflictException(
          'Cannot update shop information while application is pending review',
        );
      const previousLogoMediaId = shop.logoMediaId;
      const logo =
        input.logoMediaId && input.logoMediaId === shop.logoMediaId
          ? await manager.findOneByOrFail(Media, { id: input.logoMediaId })
          : input.logoMediaId
            ? await this.mediaService.verifyMedia(
                manager,
                currentUserId,
                input.logoMediaId,
                5 * 1024 * 1024,
              )
            : null;
      if (logo && logo.mediaType !== MediaType.IMAGE)
        throw new BadRequestException('Shop logo must be an image');
      const { logoMediaId, ...shopInput } = input;
      repository.merge(shop, {
        ...shopInput,
        description:
          input.description !== undefined
            ? input.description || null
            : undefined,
        logoMediaId: logoMediaId !== undefined ? (logo?.id ?? null) : undefined,
      });
      const saved = await repository.save(shop);
      if (
        logoMediaId !== undefined &&
        previousLogoMediaId &&
        previousLogoMediaId !== saved.logoMediaId &&
        !(await manager.existsBy(Shop, { logoMediaId: previousLogoMediaId }))
      ) {
        await manager.update(
          Media,
          { id: previousLogoMediaId },
          { isAttached: false, retiredAt: new Date() },
        );
      }
      const logoMedia =
        logoMediaId !== undefined
          ? logo
          : saved.logoMediaId
            ? await manager.findOneBy(Media, { id: saved.logoMediaId })
            : null;
      return this.toView({ ...saved, logoMedia });
    });
  }

  async findMyMemberships(userId: string) {
    const members = await this.shopMemberRepository.find({
      where: { userId },
      relations: { shop: { logoMedia: true } },
      order: { joinedAt: 'DESC' },
    });
    return members.map((m) => ({
      ...m,
      shop: { ...this.toView(m.shop), ...publicIdentitySaleState(m.shop) },
      status: 'ACTIVE',
    }));
  }

  async findMembers(
    shopId: string,
  ): Promise<(ShopMember & { roles: { id: string; name: string }[] })[]> {
    const members = await this.shopMemberRepository.find({
      where: { shopId },
      relations: { user: true },
      order: { memberRole: 'ASC', joinedAt: 'ASC' },
    });
    if (!members.length) return [];

    const assignments = await this.dataSource
      .getRepository(ShopMemberRoleAssignment)
      .createQueryBuilder('assignment')
      .innerJoin(
        ShopRole,
        'role',
        'role.id = assignment.roleId AND role.shopId = :shopId',
        { shopId },
      )
      .where('assignment.memberId IN (:...memberIds)', {
        memberIds: members.map((m) => m.id),
      })
      .select([
        'assignment.memberId AS "memberId"',
        'role.id AS "roleId"',
        'role.name AS "roleName"',
      ])
      .getRawMany<{ memberId: string; roleId: string; roleName: string }>();

    const rolesByMemberId = new Map<string, { id: string; name: string }[]>();
    for (const row of assignments) {
      const list = rolesByMemberId.get(row.memberId) ?? [];
      list.push({ id: row.roleId, name: row.roleName });
      rolesByMemberId.set(row.memberId, list);
    }

    return members.map((member) => ({
      ...member,
      roles: rolesByMemberId.get(member.id) ?? [],
    }));
  }

  async removeMember(shopId: string, memberId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const member = await manager.findOneByOrFail(ShopMember, {
        id: memberId,
        shopId,
      });
      if (member.memberRole === ShopMemberRole.OWNER)
        throw new ForbiddenException('Shop owner membership cannot be removed');
      await manager.remove(member);
    });
  }

  invite(shopId: string, { email, roleIds }: InviteShopMemberInput) {
    return this.dataSource.transaction(async (manager) => {
      const { id: userId } = await manager.findOneByOrFail(User, {
        email: email.trim().toLowerCase(),
      });
      if (
        await manager.findOneBy(ShopMember, {
          userId,
        })
      )
        throw new ConflictException('User already belongs to a shop');
      const ids = [...new Set(roleIds)];
      const roles = ids.length
        ? await manager.findBy(ShopRole, { id: In(ids), shopId })
        : [];
      if (roles.length !== ids.length)
        throw new BadRequestException('Invalid shop roles');
      const existing = await manager.findOneBy(ShopInvitation, {
        shopId,
        userId,
        status: ShopInvitationStatus.PENDING,
      });
      if (existing && existing.expiresAt > new Date())
        throw new ConflictException('An invitation is already pending');
      if (existing)
        await manager.update(
          ShopInvitation,
          { id: existing.id },
          { status: ShopInvitationStatus.REVOKED },
        );
      const invitation = await manager.save(
        ShopInvitation,
        manager.create(ShopInvitation, {
          shopId,
          userId,
          roleIds: ids,
          status: ShopInvitationStatus.PENDING,
          expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        }),
      );
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.SHOP_INVITATION_CREATED,
        resourceId: invitation.id,
        payload: {
          invitationId: invitation.id,
          shopId,
          userId,
        },
      });
      return invitation;
    });
  }

  async findMyInvitations(userId: string) {
    const invitations = await this.dataSource
      .getRepository(ShopInvitation)
      .find({
        where: {
          userId,
          status: ShopInvitationStatus.PENDING,
          expiresAt: MoreThan(new Date()),
        },
        relations: { shop: true },
        order: { createdAt: 'DESC' },
      });
    return invitations;
  }

  async list(shopId: string) {
    return this.dataSource.getRepository(ShopInvitation).find({
      where: {
        shopId,
        status: ShopInvitationStatus.PENDING,
        expiresAt: MoreThan(new Date()),
      },
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
  }

  revoke(shopId: string, invitationId: string) {
    return this.dataSource.transaction(async (manager) => {
      const invitation = await manager.findOneOrFail(ShopInvitation, {
        where: {
          id: invitationId,
          shopId,
          status: ShopInvitationStatus.PENDING,
        },
      });
      invitation.status = ShopInvitationStatus.REVOKED;
      return manager.save(invitation);
    });
  }

  leave(shopId: string, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      const member = await manager.findOneByOrFail(ShopMember, {
        shopId,
        userId,
      });
      if (member.memberRole === ShopMemberRole.OWNER)
        throw new ForbiddenException(
          'Owner must transfer ownership before leaving',
        );
      await manager.remove(member);
    });
  }

  accept(userId: string, invitationId: string) {
    return this.dataSource.transaction(async (manager) => {
      const invitation = await manager.findOneOrFail(ShopInvitation, {
        where: { id: invitationId, userId },
      });
      if (
        invitation.status !== ShopInvitationStatus.PENDING ||
        invitation.expiresAt <= new Date()
      )
        throw new BadRequestException('Invitation is no longer valid');
      const validRoles = invitation.roleIds.length
        ? await manager.findBy(ShopRole, {
            id: In(invitation.roleIds),
            shopId: invitation.shopId,
          })
        : [];
      if (validRoles.length !== invitation.roleIds.length)
        throw new BadRequestException(
          'Invitation roles are no longer available',
        );
      let member: ShopMember;
      try {
        member = await manager.save(
          ShopMember,
          manager.create(ShopMember, {
            shopId: invitation.shopId,
            userId,
            memberRole: ShopMemberRole.STAFF,
          }),
        );
      } catch (error) {
        handleDatabaseConstraint(error, {
          UQ_shop_members_user: 'User already belongs to a shop',
        });
      }
      await manager.save(
        ShopMemberRoleAssignment,
        invitation.roleIds.map((roleId) => ({ memberId: member.id, roleId })),
      );
      invitation.status = ShopInvitationStatus.ACCEPTED;
      await manager.save(invitation);
      return member;
    });
  }
}
