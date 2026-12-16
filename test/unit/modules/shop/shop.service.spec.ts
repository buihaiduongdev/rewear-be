import { ConflictException, ForbiddenException } from '@nestjs/common';

import { EntityNotFoundError, QueryFailedError } from 'typeorm';
import type { EntityManager, Repository } from 'typeorm';

import type { Media } from '@/modules/media/entities';
import { Shop, ShopMember } from '@/modules/shop/entities';
import { ShopMemberRole, ShopStatus } from '@/modules/shop/enums';
import { ShopService } from '@/modules/shop/shop.service';
import { User } from '@/modules/user/entities';

describe('ShopService', () => {
  const ownerId = 'eb9ab2f0-97dd-456c-809f-75831b227895';
  const shop: Shop = {
    id: 'f844ab9a-6f7a-4495-bc34-064bf3bf32d5',
    name: 'Re.wear Closet',
    description: null,
    logoMediaId: 'f344ab9a-6f7a-4495-bc34-064bf3bf32d5',
    status: ShopStatus.ACTIVE,
    members: [],
    createdAt: new Date('2026-10-18T00:00:00.000Z'),
    updatedAt: new Date('2026-10-18T00:00:00.000Z'),
  };
  const ownerMembership: ShopMember = {
    id: 'a2192cf2-d737-4d70-ae0b-ea30399453e7',
    shopId: shop.id,
    shop,
    userId: ownerId,
    user: { id: ownerId } as User,
    memberRole: ShopMemberRole.OWNER,
    createdAt: new Date('2026-10-18T00:00:00.000Z'),
    updatedAt: new Date('2026-10-18T00:00:00.000Z'),
  };

  const shopRepository: jest.Mocked<
    Pick<
      Repository<Shop>,
      | 'find'
      | 'findOne'
      | 'findOneOrFail'
      | 'findOneBy'
      | 'findOneByOrFail'
      | 'save'
      | 'merge'
    >
  > = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneOrFail: jest.fn(),
    findOneBy: jest.fn(),
    findOneByOrFail: jest.fn(),
    save: jest.fn(),
    merge: jest.fn(),
  };
  const memberRepository: jest.Mocked<
    Pick<
      Repository<ShopMember>,
      | 'find'
      | 'findOne'
      | 'findOneOrFail'
      | 'findOneBy'
      | 'findOneByOrFail'
      | 'create'
      | 'save'
    >
  > = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneOrFail: jest.fn(),
    findOneBy: jest.fn(),
    findOneByOrFail: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };
  const entityManager = {
    transaction: jest.fn(),
    query: jest.fn(),
    existsBy: jest.fn(),
    update: jest.fn(),
    findOneOrFail: jest.fn(),
    findOneBy: jest.fn(),
    findOneByOrFail: jest.fn(),
    getRepository: jest.fn(),
    merge: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };
  Object.assign(shopRepository, { manager: entityManager });
  const uploads = { verifyMedia: jest.fn(), replaceImages: jest.fn() };
  const service = new ShopService(
    shopRepository as unknown as Repository<Shop>,
    memberRepository as unknown as Repository<ShopMember>,
    { initializeDefaultRoles: jest.fn() } as never,
    uploads as never,
    { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
    { record: jest.fn() } as never,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    entityManager.getRepository.mockReturnValue(shopRepository);
    entityManager.findOneByOrFail.mockImplementation((_entity, criteria) =>
      shopRepository.findOneByOrFail(criteria),
    );
    entityManager.findOneOrFail.mockImplementation((_entity, options) =>
      shopRepository.findOneOrFail(options),
    );
    entityManager.merge.mockImplementation((_entity, shop, input) =>
      shopRepository.merge(shop, input),
    );
    entityManager.save.mockImplementation((_entity, shop) =>
      shopRepository.save(shop),
    );
    entityManager.existsBy.mockResolvedValue(false);
    entityManager.transaction.mockImplementation(
      async (run: (manager: EntityManager) => Promise<unknown>) =>
        run(entityManager as unknown as EntityManager),
    );
    shopRepository.merge.mockImplementation((entity, ...sources) => {
      for (const source of sources) {
        Object.assign(
          entity,
          Object.fromEntries(
            Object.entries(source).filter(([, value]) => value !== undefined),
          ),
        );
      }
      return entity;
    });
  });

  it('returns membership creation time without a fabricated status', async () => {
    memberRepository.findOneOrFail.mockResolvedValueOnce(ownerMembership);
    const membership = await service.findMyMembership(ownerId);
    expect(membership).not.toHaveProperty('status');
    expect(membership?.createdAt).toEqual(ownerMembership.createdAt);
  });

  it('throws when the user has no shop', async () => {
    memberRepository.findOneOrFail.mockRejectedValueOnce(
      new EntityNotFoundError(ShopMember, { userId: ownerId }),
    );
    await expect(service.findMyMembership(ownerId)).rejects.toBeInstanceOf(
      EntityNotFoundError,
    );
  });

  it('lists only active shops in newest-first order', async () => {
    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      offset: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[shop], 1]),
      clone: jest.fn().mockReturnThis(),
      connection: { options: { type: 'postgres' } },
      expressionMap: {
        mainAlias: { name: 'shop', metadata: { columns: [] } },
        aliases: [{ name: 'shop', metadata: { columns: [] } }],
      },
    };
    Object.assign(shopRepository, {
      createQueryBuilder: jest.fn().mockReturnValue(qb),
    });

    const result = await service.findAll({ path: '/api/shops' });
    expect(result.data).toEqual([{ ...shop, logoUrl: null }]);
    expect(result.meta.totalItems).toBe(1);
    expect(qb.where).toHaveBeenCalledWith('shop.status = :status', {
      status: ShopStatus.ACTIVE,
    });
  });

  it('attaches the uploaded logo in the shop transaction', async () => {
    const logoMediaId = '0b8b4a7c-5a28-4ee3-90f6-62ba3c8f56c6';
    const newShop = { ...shop, logoMediaId };
    uploads.verifyMedia.mockResolvedValueOnce({
      id: logoMediaId,
      storageKey: 'logo.jpg',
      mediaType: 'IMAGE',
      retiredAt: null,
    });
    entityManager.create
      .mockReturnValueOnce(newShop)
      .mockReturnValueOnce(ownerMembership);
    entityManager.save
      .mockResolvedValueOnce(newShop)
      .mockResolvedValueOnce(ownerMembership);

    await service.create(ownerId, { name: shop.name, logoMediaId });

    expect(uploads.verifyMedia).toHaveBeenCalledWith(
      entityManager,
      ownerId,
      logoMediaId,
    );
    expect(entityManager.save).toHaveBeenNthCalledWith(
      1,
      Shop,
      expect.objectContaining({ logoMediaId }),
    );
  });

  it('does not expose an inactive shop through the public lookup', async () => {
    shopRepository.findOneOrFail.mockRejectedValueOnce(
      new EntityNotFoundError(Shop, { id: shop.id }),
    );

    await expect(service.findOne(shop.id)).rejects.toBeInstanceOf(
      EntityNotFoundError,
    );
    expect(shopRepository.findOneOrFail).toHaveBeenCalledWith({
      where: { id: shop.id, status: ShopStatus.ACTIVE },
      relations: { logoMedia: true, pickupLocation: true },
    });
  });

  it('creates a pending shop and its owner in one transaction', async () => {
    const logo = { id: 'logo-id', mediaType: 'IMAGE', storageKey: 'logo.jpg' };
    const newShop = { ...shop, logoMediaId: logo.id };
    uploads.verifyMedia.mockResolvedValueOnce(logo);
    entityManager.save
      .mockResolvedValueOnce(newShop)
      .mockResolvedValueOnce(ownerMembership);

    await service.create(ownerId, {
      name: 'Re.wear Closet',
      logoMediaId: logo.id,
    });
    expect(entityManager.save).toHaveBeenNthCalledWith(1, Shop, {
      name: 'Re.wear Closet',
      description: null,
      logoMediaId: logo.id,
      status: ShopStatus.INACTIVE,
    });
    expect(entityManager.save).toHaveBeenNthCalledWith(2, ShopMember, {
      shopId: shop.id,
      userId: ownerId,
      memberRole: ShopMemberRole.OWNER,
    });
  });

  it('rejects shop creation if user joins a shop concurrently', async () => {
    uploads.verifyMedia.mockResolvedValueOnce({
      id: 'logo-id',
      mediaType: 'IMAGE',
    });
    entityManager.save.mockResolvedValueOnce(shop);
    const duplicateError = new QueryFailedError(
      'INSERT INTO shop_members...',
      [],
      new Error('duplicate'),
    );
    Object.assign(duplicateError, {
      driverError: { constraint: 'UQ_shop_members_user' },
    });
    entityManager.save.mockRejectedValueOnce(duplicateError);
    await expect(
      service.create(ownerId, {
        name: 'Re.wear Closet',
        logoMediaId: 'logo-id',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it.each([
    [undefined, 'Existing description'],
    [null, null],
    ['New description', 'New description'],
  ])('updates a shop with description %p', async (description, expected) => {
    const existing = { ...shop, description: 'Existing description' };
    shopRepository.findOneOrFail.mockResolvedValueOnce(existing);
    shopRepository.save.mockImplementationOnce(
      async (entity) => entity as Shop,
    );

    await expect(
      service.update(shop.id, ownerId, {
        name: 'Updated shop',
        description,
      }),
    ).resolves.toMatchObject({
      name: 'Updated shop',
      description: expected,
    });
    expect(shopRepository.findOneOrFail).toHaveBeenCalledWith({
      where: { id: shop.id },
      relations: { logoMedia: true },
    });
    expect(shopRepository.save).toHaveBeenCalledWith(existing);
  });

  it('retires unused old shop logo when replaced', async () => {
    const oldLogoId = '11111111-1111-4111-8111-111111111111';
    const newLogoId = '22222222-2222-4222-8222-222222222222';
    const oldLogo = { id: oldLogoId } as Media;
    const existing = { ...shop, logoMediaId: oldLogoId, logoMedia: oldLogo };
    shopRepository.findOneOrFail.mockResolvedValueOnce(existing);
    entityManager.existsBy
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false);
    uploads.replaceImages.mockResolvedValueOnce([
      {
        id: newLogoId,
        storageKey: 'new-logo.jpg',
        mediaType: 'IMAGE',
        retiredAt: null,
      },
    ]);
    shopRepository.save.mockImplementationOnce(
      async (entity) => entity as Shop,
    );

    const updated = await service.update(shop.id, ownerId, {
      logoMediaId: newLogoId,
    });

    expect(updated.logoUrl).toBe('https://public.test/new-logo.jpg');
    expect(uploads.replaceImages).toHaveBeenCalledWith(
      entityManager,
      ownerId,
      [newLogoId],
      [oldLogo],
    );
  });

  it('does not allow the owner membership to be removed as staff', async () => {
    memberRepository.findOneByOrFail.mockResolvedValueOnce(ownerMembership);

    await expect(
      service.removeMember(shop.id, ownerMembership.id),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(memberRepository.save).not.toHaveBeenCalled();
  });
});
