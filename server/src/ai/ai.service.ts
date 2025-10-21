import OpenAI from 'openai';
import { Injectable } from '@nestjs/common';
import type { Response } from 'express';

const DEFAULT_MODEL = 'qwen/qwen3-vl-8b'
const ROLE_CONTENT = 'Отвечай на русском языке.'

@Injectable()
export class AiService {
  private client: OpenAI;
  private baseURL: string;


  constructor() {
    this.baseURL = process.env.OPENAI_API_KEY ?? 'http://localhost:1234/v1'
    this.client = new OpenAI({
      baseURL: this.baseURL, // адрес LM Studio API
      apiKey: "lm-studio", // можно указать любой текст, ключ не нужен
    });
  }

  private createPrompt(title: string, keywords: string, tone: string, length: number): string {
    return `
Ты — профессиональный маркетолог. Напиши описание товара на русском языке.
Только один вариант и сразу ответ, без вступолений. Никаких "Вот описание товара", сразу только ответ!

Название товара: "${title}".
Ключевые слова: ${keywords || 'нет'}.
Тональность: ${tone}.
Длина описания: ${length} предложений.

Описание должно быть естественным, читабельным и привлекающим внимание.
`
  }

  async generateDescription(model: string, title: string, keywords: string, tone: string, length: number) {
    const prompt = this.createPrompt(title, keywords, tone, length)
    const completion = await this.client.chat.completions.create({
      model: model ?? DEFAULT_MODEL,
      messages: [
        { role: "system", content: ROLE_CONTENT },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
    });

    return completion.choices[0]?.message?.content ?? 'Не удалось сгенерировать описание';
  }

  async generateDescriptionStream(res: Response, model: string, title: string, keywords: string, tone: string, length: number) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const prompt = this.createPrompt(title, keywords, tone, length)
    try {
      const stream = await this.client.chat.completions.create({
        model,
        stream: true,
        messages: [
          { role: 'system', content: ROLE_CONTENT },
          { role: 'user', content: prompt },
        ],
      });

      for await (const chunk of stream) {
        const content = chunk.choices?.[0]?.delta?.content;
        if (content) {
          res.write(`data: ${content}\n\n`);
        }
      }

      res.write('data: [DONE]\n\n');
    } catch (err) {
      console.error('Ошибка генерации:', err);
      res.write(`data: [ERROR]\n\n`);
    } finally {
      res.end();
    }
  }

  async getAvailableModels() {
    const res = await fetch(`${this.baseURL}/models`)
    return await res.json()
  }
}
