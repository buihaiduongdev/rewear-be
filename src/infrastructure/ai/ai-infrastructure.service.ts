import { Inject, Injectable } from '@nestjs/common';

import {
  AI_PROVIDER,
  type IAiGenerateInput,
  type IAiGenerateResult,
  type IAiProvider,
} from './ai-provider.interface';

@Injectable()
export class AiInfrastructureService {
  constructor(
    @Inject(AI_PROVIDER)
    private readonly provider: IAiProvider,
  ) {}

  async generate(input: IAiGenerateInput): Promise<IAiGenerateResult> {
    return this.provider.generate(input);
  }
}
