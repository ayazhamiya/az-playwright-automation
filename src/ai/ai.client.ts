// src/ai/ai.client.ts
import Anthropic from '@anthropic-ai/sdk';
import { ENV } from '../config/env.config';

/**
 * Thin wrapper around the Anthropic SDK.
 * Instantiated lazily — only created when AI features are used.
 * Set ANTHROPIC_API_KEY in your .env to enable AI features.
 */
export class AIClient {
  readonly client: Anthropic;
  readonly model: string;

  constructor() {
    if (!ENV.ANTHROPIC_API_KEY) {
      throw new Error(
        '[AI] ANTHROPIC_API_KEY is not set. Add it to your .env to use AI features.',
      );
    }
    this.client = new Anthropic({ apiKey: ENV.ANTHROPIC_API_KEY });
    this.model = ENV.ANTHROPIC_MODEL;
  }

  /**
   * Send a text-only completion request.
   */
  async complete(
    userPrompt: string,
    systemPrompt?: string,
    maxTokens = 2048,
  ): Promise<string> {
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: maxTokens,
      ...(systemPrompt ? { system: systemPrompt } : {}),
      messages: [{ role: 'user', content: userPrompt }],
    });
    const block = response.content[0];
    return block.type === 'text' ? block.text : '';
  }

  /**
   * Send a request with an optional screenshot attached (vision).
   */
  async completeWithImage(
    userPrompt: string,
    imageBase64: string,
    mediaType: 'image/png' | 'image/jpeg' | 'image/webp',
    systemPrompt?: string,
    maxTokens = 2048,
  ): Promise<string> {
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: maxTokens,
      ...(systemPrompt ? { system: systemPrompt } : {}),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: imageBase64 },
            },
            { type: 'text', text: userPrompt },
          ],
        },
      ],
    });
    const block = response.content[0];
    return block.type === 'text' ? block.text : '';
  }

  /**
   * Stream a completion, writing each token to stdout.
   * Returns the full accumulated response text.
   */
  async stream(userPrompt: string, systemPrompt?: string, maxTokens = 8192): Promise<string> {
    const stream = this.client.messages.stream({
      model: this.model,
      max_tokens: maxTokens,
      ...(systemPrompt ? { system: systemPrompt } : {}),
      messages: [{ role: 'user', content: userPrompt }],
    });

    let output = '';
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        process.stdout.write(event.delta.text);
        output += event.delta.text;
      }
    }
    process.stdout.write('\n');
    return output;
  }
}

/** Factory — creates a new client each call (validates API key at construction) */
export function createAIClient(): AIClient {
  return new AIClient();
}
