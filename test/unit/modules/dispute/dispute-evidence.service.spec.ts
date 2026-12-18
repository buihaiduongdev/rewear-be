import { verifyDisputeMedia } from '@/modules/dispute/dispute.service';

describe('dispute evidence shared media', () => {
  it('verifies owned private media directly without storage HEAD requests', async () => {
    const mediaId = '00000000-0000-4000-8000-000000000001';
    const file = {
      id: mediaId,
      mimeType: 'image/jpeg',
      sizeBytes: 12,
      storageKey: 'secret',
      retiredAt: null,
    };
    const mediaService = { verifyMedia: jest.fn().mockResolvedValue(file) };
    await verifyDisputeMedia({} as never, mediaService as never, 'u1', [
      mediaId,
    ]);
    expect(mediaService.verifyMedia).toHaveBeenCalledWith(
      {},
      'u1',
      mediaId,
      'private',
    );
  });
});
