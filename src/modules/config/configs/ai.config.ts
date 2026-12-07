import { registerAs } from '@nestjs/config';

export const aiConfig = registerAs('ai', () => ({
  apiKey: process.env.GEMINI_API_KEY?.trim(),
  model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
}));
