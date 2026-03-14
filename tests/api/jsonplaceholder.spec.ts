/**
 * JSONPlaceholder API Tests
 * Target: https://jsonplaceholder.typicode.com
 *
 * Public REST API — no auth needed. Perfect for demonstrating API testing patterns.
 * Run with: npm run test:api
 */
import { test, expect } from '../../src/fixtures';
import { z } from 'zod';

// ─── Zod Schemas for runtime type validation ───────────────────────────────

const PostSchema = z.object({
  id: z.number(),
  userId: z.number(),
  title: z.string(),
  body: z.string(),
});

const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  username: z.string(),
});

// ─── Posts ─────────────────────────────────────────────────────────────────

test.describe('JSONPlaceholder — Posts API @smoke', () => {
  test('GET /posts returns 100 posts', async ({ apiContext }) => {
    const response = await apiContext.get('/posts');
    expect(response.ok()).toBeTruthy();
    const posts = await response.json() as unknown[];
    expect(posts).toHaveLength(100);
  });

  test('GET /posts/1 returns a valid post', async ({ apiContext }) => {
    const response = await apiContext.get('/posts/1');
    expect(response.status()).toBe(200);
    const post = PostSchema.parse(await response.json());
    expect(post.id).toBe(1);
    expect(post.title.length).toBeGreaterThan(0);
  });

  test('POST /posts creates a new resource', async ({ apiContext }) => {
    const response = await apiContext.post('/posts', {
      data: { title: 'My Test Post', body: 'Test content', userId: 1 },
    });
    expect(response.status()).toBe(201);
    const created = PostSchema.parse(await response.json());
    expect(created.id).toBeDefined();
    expect(created.title).toBe('My Test Post');
  });

  test('PUT /posts/1 updates a resource', async ({ apiContext }) => {
    const response = await apiContext.put('/posts/1', {
      data: { id: 1, title: 'Updated Title', body: 'Updated body', userId: 1 },
    });
    expect(response.ok()).toBeTruthy();
    const updated = PostSchema.parse(await response.json());
    expect(updated.title).toBe('Updated Title');
  });

  test('DELETE /posts/1 returns 200', async ({ apiContext }) => {
    const response = await apiContext.delete('/posts/1');
    expect(response.ok()).toBeTruthy();
  });

  test('GET /posts?userId=1 filters posts by user @regression', async ({ apiContext }) => {
    const response = await apiContext.get('/posts?userId=1');
    expect(response.ok()).toBeTruthy();
    const posts = await response.json() as Array<{ userId: number }>;
    expect(posts.length).toBeGreaterThan(0);
    posts.forEach((post) => expect(post.userId).toBe(1));
  });
});

// ─── Users ─────────────────────────────────────────────────────────────────

test.describe('JSONPlaceholder — Users API @regression', () => {
  test('GET /users returns 10 users', async ({ apiContext }) => {
    const response = await apiContext.get('/users');
    expect(response.ok()).toBeTruthy();
    const users = await response.json() as unknown[];
    expect(users).toHaveLength(10);
  });

  test('GET /users/1 returns valid user schema', async ({ apiContext }) => {
    const response = await apiContext.get('/users/1');
    expect(response.status()).toBe(200);
    const user = UserSchema.parse(await response.json());
    expect(user.id).toBe(1);
    expect(user.email).toContain('@');
  });

  test('GET /users/1/posts returns posts for that user', async ({ apiContext }) => {
    const response = await apiContext.get('/users/1/posts');
    expect(response.ok()).toBeTruthy();
    const posts = await response.json() as Array<{ userId: number }>;
    expect(posts.length).toBeGreaterThan(0);
    posts.forEach((p) => expect(p.userId).toBe(1));
  });

  test('GET /users/999 returns 404 for unknown user', async ({ apiContext }) => {
    const response = await apiContext.get('/users/999');
    expect(response.status()).toBe(404);
  });
});
