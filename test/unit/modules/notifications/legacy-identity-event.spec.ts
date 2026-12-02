import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { buildNotificationDrafts } from '@/modules/notifications/notification-draft.builder';

describe('legacy identity renewal events', () => {
  it('does not notify users about a removed renewal flow', async () => {
    await expect(
      buildNotificationDrafts({} as never, {
        eventId: 'event',
        eventType: EVENT_TYPES.SHOP_IDENTITY_RENEWAL,
        resourceId: 'application',
        payload: {
          kycId: 'application',
          shopId: 'shop',
          applicantId: 'owner',
          identityExpiresOn: '2026-01-01',
          stage: 'paused',
          dedupKey: 'legacy',
        },
      }),
    ).resolves.toEqual([]);
  });
});
