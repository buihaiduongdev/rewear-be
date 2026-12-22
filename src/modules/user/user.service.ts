import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import * as argon2 from 'argon2';
import { paginate, type PaginateQuery } from 'nestjs-paginate';
import { Repository } from 'typeorm';

import { handleDatabaseConstraint } from '@/common/utils/database-constraint.util';
import { AuthProvider } from '@/modules/auth/enums';
import type { RegisterInput } from '@/modules/auth/schemas/auth.schema';
import { ORDER_PAYMENT_METHOD } from '@/modules/order/constants/order.constant';
import { SHOP_LEDGER_ENTRY_TYPE } from '@/modules/shop-finance/constants/payout.constant';
import { ShopMember } from '@/modules/shop/entities';

import { User } from './entities';
import { UserRole, UserStatus } from './enums';
import { USER_PAGINATION_CONFIG } from './pagination.config';
import type {
  CreateUserInput,
  UpdateProfileInput,
  UpdateUserInput,
} from './schemas/user.schema';

type OAuthProfile = {
  providerAccountId: string;
  email: string;
  fullName: string;
  provider: AuthProvider;
  isEmailVerified?: boolean;
};

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(ShopMember)
    private readonly shopMemberRepository: Repository<ShopMember>,
  ) {}

  async register(input: RegisterInput): Promise<User> {
    const user = this.userRepository.create({
      email: this.normalizeEmail(input.email),
      password: await argon2.hash(input.password),
      fullName: input.fullName,
      provider: AuthProvider.CREDENTIALS,
      providerAccountId: null,
      role: UserRole.USER,
      status: UserStatus.INACTIVE,
    });
    try {
      return await this.userRepository.save(user);
    } catch (error) {
      handleDatabaseConstraint(error, {
        UQ_users_email: 'Email is already registered',
      });
    }
  }

  async create(input: CreateUserInput): Promise<User> {
    try {
      return await this.userRepository.save(
        this.userRepository.create({
          email: this.normalizeEmail(input.email),
          password: await argon2.hash(input.password),
          fullName: input.fullName,
          provider: AuthProvider.CREDENTIALS,
          providerAccountId: null,
          role: input.role ?? UserRole.USER,
          status: input.status ?? UserStatus.ACTIVE,
        }),
      );
    } catch (error) {
      handleDatabaseConstraint(error, {
        UQ_users_email: 'Email is already registered',
      });
    }
  }

  async findAll(query: PaginateQuery) {
    const result = await paginate(
      query,
      this.userRepository,
      USER_PAGINATION_CONFIG,
    );
    const ids = result.data.map((u) => u.id);
    if (!ids.length) return result;
    const [codRows, disputeRows] = await Promise.all([
      this.userRepository.manager.query<{ userId: string; count: number }[]>(
        `SELECT o."buyerId" AS "userId", COUNT(*)::int AS count
         FROM orders o
         WHERE o."buyerId" = ANY($1)
           AND o."paymentMethod" = $2
           AND o."carrierReturnedAt" IS NOT NULL
           AND NOT EXISTS (
             SELECT 1 FROM shop_ledger_entries e
             WHERE e."orderId" = o.id AND e.type = $3
           )
         GROUP BY o."buyerId"`,
        [
          ids,
          ORDER_PAYMENT_METHOD.COD,
          SHOP_LEDGER_ENTRY_TYPE.COD_SHIPPING_DEBIT,
        ],
      ),
      this.userRepository.manager.query<{ userId: string; count: number }[]>(
        `SELECT dc."buyerId" AS "userId", COUNT(*)::int AS count
         FROM dispute_cases dc
         WHERE dc."buyerId" = ANY($1)
         GROUP BY dc."buyerId"`,
        [ids],
      ),
    ]);
    const codByUser = new Map(codRows.map((r) => [r.userId, Number(r.count)]));
    const disputeByUser = new Map(
      disputeRows.map((r) => [r.userId, Number(r.count)]),
    );
    return {
      ...result,
      data: result.data.map((user) => ({
        ...user,
        codReturnCount: codByUser.get(user.id) ?? 0,
        disputeCount: disputeByUser.get(user.id) ?? 0,
      })),
    };
  }

  findById(id: string): Promise<User> {
    return this.userRepository.findOneByOrFail({ id });
  }

  async findProfile(id: string) {
    const user = await this.findById(id);
    const membership = await this.shopMemberRepository.findOne({
      where: { userId: id },
      relations: { shop: true },
    });
    return {
      ...user,
      shop: membership
        ? {
            id: membership.shop.id,
            name: membership.shop.name,
            memberRole: membership.memberRole,
          }
        : null,
    };
  }

  async findByEmail(email: string, withPassword = false): Promise<User | null> {
    const query = this.userRepository
      .createQueryBuilder('user')
      .where('LOWER(user.email) = :email', {
        email: this.normalizeEmail(email),
      });
    if (withPassword) query.addSelect('user.password');
    return query.getOne();
  }

  async findOrCreateByOAuth(profile: OAuthProfile): Promise<User> {
    const byProvider = await this.userRepository.findOneBy({
      provider: profile.provider,
      providerAccountId: profile.providerAccountId,
    });
    if (byProvider) return byProvider;

    if (!profile.isEmailVerified) {
      throw new ConflictException('Email from OAuth provider must be verified');
    }

    const byEmail = await this.findByEmail(profile.email);
    if (byEmail && !byEmail.providerAccountId) {
      byEmail.providerAccountId = profile.providerAccountId;
      return this.userRepository.save(byEmail);
    }
    if (byEmail) return byEmail;

    return this.userRepository.save(
      this.userRepository.create({
        email: this.normalizeEmail(profile.email),
        password: null,
        fullName: profile.fullName.trim(),
        provider: profile.provider,
        providerAccountId: profile.providerAccountId,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      }),
    );
  }

  async update(id: string, input: UpdateUserInput): Promise<User> {
    const user = await this.findById(id);
    this.userRepository.merge(user, {
      ...input,
      ...(input.email ? { email: this.normalizeEmail(input.email) } : {}),
      ...(input.password
        ? { password: await argon2.hash(input.password) }
        : {}),
    });
    try {
      return await this.userRepository.save(user);
    } catch (error) {
      handleDatabaseConstraint(error, {
        UQ_users_email: 'Email is already registered',
      });
    }
  }

  async updateProfile(id: string, input: UpdateProfileInput): Promise<User> {
    const user = await this.findById(id);
    user.fullName = input.fullName;
    return this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const result = await this.userRepository.delete(id);
    if (!result.affected) throw new NotFoundException('User not found');
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
