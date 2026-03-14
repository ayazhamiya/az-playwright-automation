// src/api/rest.client.ts
import type { APIRequestContext, APIResponse } from '@playwright/test';
import { z } from 'zod';
import { createLogger } from '../utils/logger';

const log = createLogger('RestClient');

/**
 * Typed REST client wrapping Playwright's APIRequestContext.
 * Provides logging, error handling, and typed responses.
 *
 * Usage in tests:
 *   const client = new RestClient(apiContext);
 *   const posts = await client.get('/posts', PostSchema.array());
 *   const post  = await client.get<Post>('/posts/1');  // no schema — unsafe cast
 */
export class RestClient {
  constructor(private readonly context: APIRequestContext) {}

  async get<T>(path: string, schema?: z.ZodType<T>): Promise<T> {
    log.debug(`GET ${path}`);
    const response = await this.context.get(path);
    await this.assertOk(response, 'GET', path);
    return this.parse<T>(await response.json(), schema);
  }

  async post<T>(path: string, data: unknown, schema?: z.ZodType<T>): Promise<T> {
    log.debug(`POST ${path}`);
    const response = await this.context.post(path, { data });
    await this.assertOk(response, 'POST', path);
    return this.parse<T>(await response.json(), schema);
  }

  async put<T>(path: string, data: unknown, schema?: z.ZodType<T>): Promise<T> {
    log.debug(`PUT ${path}`);
    const response = await this.context.put(path, { data });
    await this.assertOk(response, 'PUT', path);
    return this.parse<T>(await response.json(), schema);
  }

  async patch<T>(path: string, data: unknown, schema?: z.ZodType<T>): Promise<T> {
    log.debug(`PATCH ${path}`);
    const response = await this.context.patch(path, { data });
    await this.assertOk(response, 'PATCH', path);
    return this.parse<T>(await response.json(), schema);
  }

  async delete(path: string): Promise<void> {
    log.debug(`DELETE ${path}`);
    const response = await this.context.delete(path);
    await this.assertOk(response, 'DELETE', path);
  }

  /** Return the raw APIResponse without parsing */
  async raw(method: string, path: string, data?: unknown): Promise<APIResponse> {
    return this.context.fetch(path, { method, data: data ? JSON.stringify(data) : undefined });
  }

  private parse<T>(data: unknown, schema?: z.ZodType<T>): T {
    return schema ? schema.parse(data) : (data as T);
  }

  private async assertOk(response: APIResponse, method: string, path: string): Promise<void> {
    if (!response.ok()) {
      const body = await response.text().catch(() => '');
      throw new Error(
        `[RestClient] ${method} ${path} → HTTP ${response.status()}: ${body.slice(0, 300)}`,
      );
    }
  }
}
