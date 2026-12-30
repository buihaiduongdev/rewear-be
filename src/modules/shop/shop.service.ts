import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import ms from 'ms';
import { paginate, type PaginateQuery } from 'nestjs-paginate';
import { In, IsNull, MoreThan, Not, Repository } from 'typeorm';

import { handleDatabaseConstraint } from '@/common/utils/database-constraint.util';
import { StorageService } from '@/infrastructure/storage';
import { ShopMemberRoleAssignment } from '@/modules/authorization/entities/shop-member-role-assignment.entity';
import { ShopRole } from '@/modules/authorization/entities/shop-role.entity';
import { ShopRoleService } from '@/modules/authorization/shop-role.service';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { MediaType } from '@/modules/media/enums';
import { MediaService } from '@/modules/media/media.service';
import { ShopKyc } from '@/modules/shop-kyc/entities';
import { User } from '@/modules/user/entities';

import { Shop, ShopMember } from './entities';
import { ShopFollow } from './entities/shop-follow.entity';
import { ShopInvitation } from './entities/shop-invitation.entity';
import { ShopMemberRole, ShopStatus } from './enums';
import {
  SHOP_FOLLOW_PAGINATION_CONFIG,
  SHOP_PAGINATION_CONFIG,
} from './pagination.config';
import type {
  CreateShopInput,
  InviteShopMemberInput,
  UpdateShopInput,
} from './schemas/shop.schema';

const INVITATION_EXPIRY = ms('3d');

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(ShopMember)
    private readonly shopMemberRepository: Repository<ShopMember>,
    private readonly shopRoleService: ShopRoleService,
    private readonly mediaService: MediaService,
    private readonly storageService: StorageService,
    private readonly outboxService: OutboxService,
  ) {}

  async follow(userId: string, shopId: string) {
    await this.shopRepository.findOneByOrFail({
      id: shopId,
      status: ShopStatus.ACTIVE,
    });
    await this.shopRepository.manager
      .createQueryBuilder()
      .insert()
      .into(ShopFollow)
      .values({ userId, shopId })
      .orIgnore()
      .execute();
    return { shopId, following: true };
  }

  async unfollow(userId: string, shopId: string) {
    await this.shopRepository.manager.delete(ShopFollow, { userId, shopId });
    return { shopId, following: false };
  }

  async followState(userId: string, shopId: string) {
    const row = await this.shopRepository.manager.findOneBy(ShopFollow, {
      userId,
      shopId,
    });
    return { shopId, following: !!row };
  }

  async findFollowedShops(userId: string, query: PaginateQuery) {
    const qb = this.shopRepository.manager
      .getRepository(ShopFollow)
      .createQueryBuilder('follow')
      .innerJoinAndSelect('follow.shop', 'shop')
      .leftJoinAndSelect('shop.logoMedia', 'logoMedia')
      .where('follow.userId = :userId', { userId });
    const result = await paginate(query, qb, SHOP_FOLLOW_PAGINATION_CONFIG);
    return {
      ...result,
      data: result.data.map((follow) => ({
        ...follow,
        shop: this.toView(follow.shop),
      })),
    };
  }

  async findAll(query: PaginateQuery, includeInactive = false) {
    if (!includeInactive && !query.sortBy?.length) {
      const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
      const page = Math.max(Number(query.page) || 1, 1);
      const offset = (page - 1) * limit;
      const totalItems = await this.shopRepository.countBy({
        status: ShopStatus.ACTIVE,
      });
      const rankedRows = totalItems
        ? ((await this.shopRepository.manager.query<
            { id: string; ratingAverage: string | null; reviewCount: number }[]
          >(
            `WITH stats AS (
               SELECT s.id,
                      COUNT(r.id)::int AS cnt,
                      AVG(r.stars)::float AS avg_stars
               FROM shops s
               LEFT JOIN shop_ratings r
                 ON r."shopId" = s.id AND r.invalidated = false
               WHERE s.status = $1
               GROUP BY s.id
             ),
             global AS (
               SELECT COALESCE(AVG(avg_stars), 0) AS prior,
                      GREATEST(COALESCE(AVG(cnt) FILTER (WHERE cnt > 0), 1), 1) AS min_votes
               FROM stats
             )
             SELECT s.id,
                    ROUND(s.avg_stars::numeric, 2)::text AS "ratingAverage",
                    s.cnt AS "reviewCount"
             FROM stats s, global g
             ORDER BY
               CASE WHEN s.cnt > 0
                 THEN (s.cnt * s.avg_stars + g.min_votes * g.prior) / (s.cnt + g.min_votes)
                 ELSE -1
               END DESC,
               s.cnt DESC,
               s.id DESC
             LIMIT $2 OFFSET $3`,
            [ShopStatus.ACTIVE, limit, offset],
          )) ?? [])
        : [];
      const ids = rankedRows.map((r) => r.id);
      const entities = ids.length
        ? await this.shopRepository.find({
            where: ids.map((id) => ({ id })),
            relations: { logoMedia: true },
          })
        : [];
      const entityById = new Map(entities.map((e) => [e.id, e]));
      const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
      return {
        data: rankedRows
          .map((r) => {
            const entity = entityById.get(r.id);
            if (!entity) return null;
            return {
              ...this.toView(entity),
              ratingAverage:
                r.ratingAverage !== null ? Number(r.ratingAverage) : null,
              reviewCount: Number(r.reviewCount),
            };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null),
        meta: {
          itemsPerPage: limit,
          totalItems,
          currentPage: page,
          totalPages,
          sortBy: [['ratingAverage', 'DESC']] as [string, string][],
        },
        links: {
          first: '',
          previous: '',
          current: '',
          next: '',
          last: '',
        },
      };
    }

    const qb = this.shopRepository
      .createQueryBuilder('shop')
      .leftJoinAndSelect('shop.logoMedia', 'logoMedia');
    if (!includeInactive) {
      qb.where('shop.status = :status', { status: ShopStatus.ACTIVE });
    }
    const result = await paginate(query, qb, SHOP_PAGINATION_CONFIG);
    const ids = result.data.map((row) => row.id);
    const disputeRows =
      includeInactive && ids.length
        ? ((await this.shopRepository.manager.query<
            { shopId: string; count: number }[]
          >(
            `SELECT dc."shopId" AS "shopId", COUNT(*)::int AS count
           FROM dispute_cases dc
           WHERE dc."shopId" = ANY($1)
           GROUP BY dc."shopId"`,
            [ids],
          )) ?? [])
        : [];
    const disputeByShop = new Map(
      disputeRows.map((r) => [r.shopId, Number(r.count)]),
    );
    const ratingRows = ids.length
      ? ((await this.shopRepository.manager.query<
          { shopId: string; avg: string | null; count: number }[]
        >(
          `SELECT r."shopId" AS "shopId",
                  ROUND(AVG(r.stars)::numeric, 2)::text AS avg,
                  COUNT(*)::int AS count
           FROM shop_ratings r
           WHERE r."shopId" = ANY($1) AND r.invalidated = false
           GROUP BY r."shopId"`,
          [ids],
        )) ?? [])
      : [];
    const ratingByShop = new Map(
      ratingRows.map((r) => [
        r.shopId,
        {
          ratingAverage: r.avg !== null ? Number(r.avg) : null,
          reviewCount: Number(r.count),
        },
      ]),
    );
    return {
      ...result,
      data: result.data.map((row) => ({
        ...this.toView(row),
        ...(includeInactive
          ? { disputeCount: disputeByShop.get(row.id) ?? 0 }
          : {}),
        ...(ratingByShop.get(row.id) ?? {
          ratingAverage: null,
          reviewCount: 0,
        }),
      })),
    };
  }

  async updateStatus(shopId: string, status: ShopStatus) {
    const shop = await this.shopRepository.findOneOrFail({
      where: { id: shopId },
      relations: { logoMedia: true },
    });
    shop.status = status;
    await this.shopRepository.save(shop);
    return this.toView(shop);
  }

  async findOne(id: string) {
    const row = await this.shopRepository.findOneOrFail({
      where: { id, status: ShopStatus.ACTIVE },
      relations: { logoMedia: true, pickupLocation: true },
    });
    const [ownerVerified, followerCount] = await Promise.all([
      this.shopRepository.manager.existsBy(ShopKyc, {
        shopId: row.id,
        submittedAt: Not(IsNull()),
        reviewedAt: Not(IsNull()),
        reviewedById: Not(IsNull()),
      }),
      this.shopRepository.manager.countBy(ShopFollow, { shopId: row.id }),
    ]);
    const location = row.pickupLocation
      ? [row.pickupLocation.districtName, row.pickupLocation.provinceName]
          .filter(Boolean)
          .join(', ')
      : null;
    return { ...this.toView(row), ownerVerified, followerCount, location };
  }

  async adminFindOne(id: string) {
    const row = await this.shopRepository.findOneOrFail({
      where: { id },
      relations: { logoMedia: true, pickupLocation: true },
    });
    const manager = this.shopRepository.manager;
    const [ownerMember, kyc, statsRows] = await Promise.all([
      manager.findOne(ShopMember, {
        where: { shopId: id, memberRole: ShopMemberRole.OWNER },
        relations: { user: true },
      }),
      manager.findOne(ShopKyc, {
        where: { shopId: id },
      }),
      manager.query<
        {
          memberCount: number;
          productCount: number;
          orderCount: number;
          disputeCount: number;
          followerCount: number;
          reviewCount: number;
          ratingAverage: string | null;
        }[]
      >(
        `SELECT
           (SELECT COUNT(*)::int FROM shop_members WHERE "shopId" = $1) AS "memberCount",
           (SELECT COUNT(*)::int FROM products WHERE "shopId" = $1) AS "productCount",
           (SELECT COUNT(*)::int FROM orders WHERE "shopId" = $1) AS "orderCount",
           (SELECT COUNT(*)::int FROM dispute_cases WHERE "shopId" = $1) AS "disputeCount",
           (SELECT COUNT(*)::int FROM shop_follows WHERE "shopId" = $1) AS "followerCount",
           (SELECT COUNT(*)::int FROM shop_ratings WHERE "shopId" = $1 AND invalidated = false) AS "reviewCount",
           (SELECT ROUND(AVG(stars)::numeric, 2)::text FROM shop_ratings WHERE "shopId" = $1 AND invalidated = false) AS "ratingAverage"`,
        [id],
      ),
    ]);
    const stats = statsRows[0];
    return {
      ...this.toView(row),
      owner: ownerMember?.user
        ? {
            id: ownerMember.user.id,
            fullName: ownerMember.user.fullName,
            email: ownerMember.user.email,
          }
        : null,
      kyc: kyc
        ? {
            id: kyc.id,
            documentNumber: kyc.documentNumber,
            submittedAt: kyc.submittedAt,
            reviewedAt: kyc.reviewedAt,
            reason: kyc.reason,
          }
        : null,
      pickupLocation: row.pickupLocation
        ? {
            contactName: row.pickupLocation.contactName,
            phone: row.pickupLocation.phone,
            addressLine1: row.pickupLocation.addressLine1,
            wardName: row.pickupLocation.wardName,
            districtName: row.pickupLocation.districtName,
            provinceName: row.pickupLocation.provinceName,
            ghnSyncStatus: row.pickupLocation.ghnSyncStatus,
            ghnShopId: row.pickupLocation.ghnShopId,
          }
        : null,
      stats: {
        memberCount: stats?.memberCount ?? 0,
        productCount: stats?.productCount ?? 0,
        orderCount: stats?.orderCount ?? 0,
        disputeCount: stats?.disputeCount ?? 0,
        followerCount: stats?.followerCount ?? 0,
        reviewCount: stats?.reviewCount ?? 0,
        ratingAverage:
          stats?.ratingAverage !== null && stats?.ratingAverage !== undefined
            ? Number(stats.ratingAverage)
            : null,
      },
    };
  }

  async findMyMembership(userId: string) {
    const member = await this.shopMemberRepository.findOneOrFail({
      where: { userId },
      relations: { shop: { logoMedia: true } },
    });
    return { ...member, shop: this.toView(member.shop) };
  }

  create(userId: string, input: CreateShopInput) {
    return this.shopRepository.manager.transaction(async (manager) => {
      const logo = await this.mediaService.verifyMedia(
        manager,
        userId,
        input.logoMediaId,
      );
      if (logo.mediaType !== MediaType.IMAGE)
        throw new BadRequestException('Shop logo must be an image');
      const shop = await manager.save(Shop, {
        name: input.name,
        description: input.description || null,
        logoMediaId: logo.id,
        status: ShopStatus.INACTIVE,
      });
      try {
        await manager.save(ShopMember, {
          shopId: shop.id,
          userId,
          memberRole: ShopMemberRole.OWNER,
        });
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
    return this.shopRepository.manager.transaction(async (manager) => {
      const shop = await manager.findOneOrFail(Shop, {
        where: { id: shopId },
        relations: { logoMedia: true },
      });
      if (input.logoMediaId && input.logoMediaId !== shop.logoMediaId) {
        const [logo] = await this.mediaService.replaceImages(
          manager,
          currentUserId,
          [input.logoMediaId],
          shop.logoMedia ? [shop.logoMedia] : [],
        );
        shop.logoMedia = logo;
      }

      manager.merge(Shop, shop, input);
      return this.toView(await manager.save(Shop, shop));
    });
  }

  async findMembers(shopId: string) {
    const members = await this.shopMemberRepository.find({
      where: { shopId },
      relations: { user: true, roleAssignments: { role: true } },
      order: { memberRole: 'ASC', createdAt: 'ASC' },
    });
    return members.map((member) => ({
      ...member,
      roles: (member.roleAssignments ?? []).map(({ role }) => ({
        id: role.id,
        name: role.name,
      })),
    }));
  }

  async removeMember(shopId: string, memberId: string): Promise<void> {
    const member = await this.shopMemberRepository.findOneByOrFail({
      id: memberId,
      shopId,
    });
    if (member.memberRole === ShopMemberRole.OWNER)
      throw new ForbiddenException('Shop owner membership cannot be removed');
    await this.shopMemberRepository.remove(member);
  }

  invite(shopId: string, { email, roleIds }: InviteShopMemberInput) {
    return this.shopRepository.manager.transaction(async (manager) => {
      const { id: userId } = await manager.findOneByOrFail(User, {
        email,
      });
      const ids = [...new Set(roleIds)];
      let invitation: ShopInvitation;
      try {
        invitation = await manager.save(ShopInvitation, {
          shopId,
          userId,
          roleIds: ids,
          expiresAt: new Date(Date.now() + INVITATION_EXPIRY),
        });
      } catch (error) {
        handleDatabaseConstraint(error, {
          UQ_shop_invitation_shop_user: 'An invitation already exists',
        });
      }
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

  findMyInvitations(userId: string) {
    return this.shopRepository.manager.getRepository(ShopInvitation).find({
      where: { userId },
      relations: { shop: true },
      order: { createdAt: 'DESC' },
    });
  }

  findInvitations(shopId: string) {
    return this.shopRepository.manager.getRepository(ShopInvitation).find({
      where: { shopId },
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
  }

  async revoke(shopId: string, invitationId: string): Promise<void> {
    const result = await this.shopRepository.manager.delete(ShopInvitation, {
      id: invitationId,
      shopId,
    });
    if (!result.affected) throw new NotFoundException('Invitation not found');
  }

  async leave(shopId: string, userId: string) {
    const member = await this.shopMemberRepository.findOneByOrFail({
      shopId,
      userId,
    });
    if (member.memberRole === ShopMemberRole.OWNER)
      throw new ForbiddenException(
        'Owner must transfer ownership before leaving',
      );
    await this.shopMemberRepository.remove(member);
  }

  accept(userId: string, invitationId: string) {
    return this.shopRepository.manager.transaction(async (manager) => {
      const invitation = await manager.findOneByOrFail(ShopInvitation, {
        id: invitationId,
        userId,
        expiresAt: MoreThan(new Date()),
      });
      const roleCount = await manager.countBy(ShopRole, {
        id: In(invitation.roleIds),
        shopId: invitation.shopId,
      });
      if (roleCount !== invitation.roleIds.length)
        throw new BadRequestException(
          'Invitation roles are no longer available',
        );
      let member: ShopMember;
      try {
        member = await manager.save(ShopMember, {
          shopId: invitation.shopId,
          userId,
          memberRole: ShopMemberRole.STAFF,
        });
      } catch (error) {
        handleDatabaseConstraint(error, {
          UQ_shop_members_user: 'User already belongs to a shop',
        });
      }
      await manager.save(
        ShopMemberRoleAssignment,
        invitation.roleIds.map((roleId) => ({ memberId: member.id, roleId })),
      );
      await manager.remove(invitation);
      return member;
    });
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
}
