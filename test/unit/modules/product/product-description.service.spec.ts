import { ServiceUnavailableException } from '@nestjs/common';

import { AiInfrastructureService } from '@/infrastructure/ai/ai-infrastructure.service';
import { GeminiService } from '@/infrastructure/ai/provider/gemini/gemini.service';
import type { ConfigService } from '@/modules/config';
import { ProductCondition } from '@/modules/product/enums';
import { ProductService } from '@/modules/product/product.service';
import { suggestDescriptionSchema } from '@/modules/product/schemas';

describe('ProductService.suggestProductDescription', () => {
  let service: ProductService;
  let ai: ConfigService['ai'];
  let fetchSpy: jest.SpiedFunction<typeof global.fetch>;

  beforeEach(() => {
    ai = { apiKey: 'test-gemini-key', model: 'gemini-2.5-flash' };
    service = new ProductService(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      new AiInfrastructureService(new GeminiService({ ai } as ConfigService)),
    );
    fetchSpy = jest.spyOn(global, 'fetch');
  });

  afterEach(() => fetchSpy.mockRestore());

  it('generates a Vietnamese product description from form fields', async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: '  Áo khoác denim Levi’s size M màu xanh, độ mới tốt, phù hợp mặc hằng ngày.  ',
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const result = await service.suggestProductDescription({
      title: 'Áo khoác denim cổ điển',
      categoryName: 'Áo khoác',
      brand: 'Levis',
      condition: ProductCondition.GOOD,
      size: 'M',
      color: 'Xanh dương',
      material: 'Denim 100% cotton',
      measurements: { chest: 54, length: 64 },
      defects: ['Bạc nhẹ phần cổ tay'],
    });

    expect(result).toEqual({
      description:
        'Áo khoác denim Levi’s size M màu xanh, độ mới tốt, phù hợp mặc hằng ngày.',
      model: 'gemini-2.5-flash',
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    );
    expect(url).not.toContain('test-gemini-key');
    const headers = new Headers(init?.headers);
    expect(headers.get('content-type')).toBe('application/json');
    expect(headers.get('x-goog-api-key')).toBe('test-gemini-key');
    const body = JSON.parse(String(init?.body)) as {
      contents: { parts: { text: string }[] }[];
      systemInstruction: { parts: { text: string }[] };
    };
    expect(body.systemInstruction.parts[0].text).toContain(
      'same language as the seller notes and title',
    );
    expect(body.contents[0].parts[0].text).toContain(
      'Product name: Áo khoác denim cổ điển',
    );
    expect(body.contents[0].parts[0].text).toContain('Bạc nhẹ phần cổ tay');
    expect(body.contents[0].parts[0].text).toContain(
      'chest: 54cm, length: 64cm',
    );
  });

  it('throws ServiceUnavailableException when GEMINI_API_KEY is missing', async () => {
    ai.apiKey = undefined;

    await expect(
      service.suggestProductDescription({ title: 'Áo sơ mi trắng' }),
    ).rejects.toThrow(ServiceUnavailableException);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('throws ServiceUnavailableException when Gemini responds with non-2xx status', async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'Quota exceeded' } }), {
        status: 429,
      }),
    );

    await expect(
      service.suggestProductDescription({ title: 'Áo sơ mi trắng' }),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('throws ServiceUnavailableException when Gemini times out or fails over network', async () => {
    fetchSpy.mockRejectedValueOnce(
      new DOMException('Timed out', 'TimeoutError'),
    );

    await expect(
      service.suggestProductDescription({ title: 'Áo sơ mi trắng' }),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('throws ServiceUnavailableException when Gemini returns empty content', async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ candidates: [] }), { status: 200 }),
    );

    await expect(
      service.suggestProductDescription({ title: 'Áo sơ mi trắng' }),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('validates suggestDescriptionSchema input strictly', () => {
    expect(suggestDescriptionSchema.safeParse({}).success).toBe(false);
    expect(
      suggestDescriptionSchema.safeParse({
        title: '  Quần jean ống suông  ',
        unknownField: true,
      }).success,
    ).toBe(false);
    expect(
      suggestDescriptionSchema.parse({
        title: '  Quần jean ống suông  ',
        brand: '  Uniqlo ',
      }),
    ).toEqual({
      title: 'Quần jean ống suông',
      brand: 'Uniqlo',
    });
  });
});
