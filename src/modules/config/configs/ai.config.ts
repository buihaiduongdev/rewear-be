import { registerAs } from '@nestjs/config';

export const aiConfig = registerAs('ai', () => ({
  apiKey: process.env.API_KEY?.trim(),
  model: process.env.API_MODEL?.trim() || 'gemini-3.5-flash-lite',
}));
