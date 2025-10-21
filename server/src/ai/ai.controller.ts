import type { Response } from 'express';
import { Body, Res, Controller, Post, Get } from '@nestjs/common';

import { AiService } from './ai.service';

type GenerateArgs = {
  model: string
  title: string
  keywords: string
  tone: string
  length: string
}

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) { }

  /**
   * POST /ai/generate
   * Принимает JSON { title, keywords, tone, length }
   * Возвращает сгенерированное описание.
   */
  @Post('generate')
  async generate(@Body() body: GenerateArgs) {
    const { model, title, keywords, tone, length } = body;
    const text = await this.aiService.generateDescription(model, title, keywords, tone, Number(length));
    return { text };
  }

  @Post('generate-stream')
  async generateStream(@Body() body: GenerateArgs, @Res() res: Response) {
    const { model, title, keywords, tone, length } = body
    await this.aiService.generateDescriptionStream(res, model, title, keywords, tone, Number(length))
  }

  @Get('models')
  async models() {
    return await this.aiService.getAvailableModels()
  }
}
