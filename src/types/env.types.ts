/**
 * @description Environment variables types
 * Zod schema for env variables
 */

import { z } from "zod";

export const EnvSchema = z.object({
  BASE_URL: z.url({ message: "BASE_URL must be a valid URL" }),
  APP_ENV: z
    .enum(["development", "production", "staging"], {
      message: "APP_ENV must be one of development, production, staging",
    })
    .default("development"),

  AUTH_USERNAME: z.string().min(1, { message: "AUTH_USERNAME is required" }),
  AUTH_PASSWORD: z.string().min(1, { message: "AUTH_PASSWORD is required" }),
  AUTH_STORAGE_STATE: z.string().default(".auth/storage-state.json"),
  /** How long (ms) a cached storage state is considered fresh. Default: 1 hour */
  AUTH_CACHE_TTL_MS: z.coerce.number().positive().default(3_600_000),

  API_BASE_URL: z.url({ message: "API_BASE_URL must be a valid URL" }),
  API_TIMEOUT: z.coerce.number().positive().default(30000),

  HEADLESS: z.coerce.boolean().default(true),
  SLOW_MO: z.coerce.number().nonnegative().default(0),
  DEFAULT_TIMEOUT: z.coerce.number().positive().default(30000),
  ACTION_TIMEOUT: z.coerce.number().positive().default(15000),
  NAVIGATION_TIMEOUT: z.coerce.number().positive().default(30000),

  RETRIES: z.coerce.number().nonnegative().default(1),
  WORKERS: z.coerce.number().positive().default(4),

  ENABLE_ALLURE: z.coerce.boolean().default(true),
  ENABLE_VIDEO: z.coerce.boolean().default(false),
  ENABLE_TRACE: z.coerce.boolean().default(false),
  ENABLE_SCREENSHOT: z
    .enum(["on", "off", "only-on-failure"])
    .default("only-on-failure"),

  ELASTICSEARCH_URL: z.url().default("http://localhost:9200"),
  KIBANA_URL: z.url().default("http://localhost:5601"),
  ELK_ENABLED: z.coerce.boolean().default(false),
  /** Index name prefix — results are written to <ELK_INDEX>-YYYY-MM */
  ELK_INDEX: z.string().default("playwright-results"),
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "debug", "verbose"])
    .default("info"),

  // ─── AI Features ──────────────────────────────────
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default("claude-sonnet-4-6"),
  AI_FAILURE_ANALYSIS: z.coerce.boolean().default(false),
  AI_SELF_HEALING: z.coerce.boolean().default(false),
});

export type EnvConfig = z.infer<typeof EnvSchema>;

export type AppEnvironment = EnvConfig["APP_ENV"];
