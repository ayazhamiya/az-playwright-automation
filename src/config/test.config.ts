// src/config/test.config.ts
import { ENV } from './env.config';

/**
 * Derived test configuration.
 * Maps raw env values to structured, test-friendly settings.
 * Add computed/derived values here — not in .env files.
 */
export const TestConfig = {
  /** Base URLs */
  urls: {
    app: ENV.BASE_URL,
    api: ENV.API_BASE_URL,
  },

  /** Timeout settings (ms) */
  timeouts: {
    default: ENV.DEFAULT_TIMEOUT,
    action: ENV.ACTION_TIMEOUT,
    navigation: ENV.NAVIGATION_TIMEOUT,
    api: ENV.API_TIMEOUT,
    /** Short timeout for assertions that should pass quickly */
    short: 5_000,
    /** Extended timeout for heavy operations */
    extended: 60_000,
  },

  /** Browser settings */
  browser: {
    headless: ENV.HEADLESS,
    slowMo: ENV.SLOW_MO,
    viewport: { width: 1920, height: 1080 },
    locale: 'en-US',
    timezoneId: 'Europe/Berlin',
  },

  /** Authentication */
  auth: {
    username: ENV.AUTH_USERNAME,
    password: ENV.AUTH_PASSWORD,
    storageStatePath: ENV.AUTH_STORAGE_STATE,
    /** How long (ms) a cached storage state is considered fresh */
    cacheTtlMs: ENV.AUTH_CACHE_TTL_MS,
  },

  /** Test execution */
  execution: {
    retries: ENV.RETRIES,
    workers: ENV.WORKERS,
  },

  /** Reporting & artifacts */
  reporting: {
    allure: ENV.ENABLE_ALLURE,
    video: ENV.ENABLE_VIDEO ? 'retain-on-failure' as const : 'off' as const,
    trace: ENV.ENABLE_TRACE ? 'retain-on-failure' as const : 'off' as const,
    screenshot: ENV.ENABLE_SCREENSHOT,
    outputDir: 'test-results',
  },

  /** ELK Stack */
  elk: {
    enabled: ENV.ELK_ENABLED,
    elasticsearch: ENV.ELASTICSEARCH_URL,
    kibana: ENV.KIBANA_URL,
    /** Index prefix — reporter appends -YYYY-MM for monthly rotation */
    index: ENV.ELK_INDEX,
    logLevel: ENV.LOG_LEVEL,
  },

  /** AI Features */
  ai: {
    apiKey: ENV.ANTHROPIC_API_KEY,
    model: ENV.ANTHROPIC_MODEL,
    failureAnalysis: ENV.AI_FAILURE_ANALYSIS,
    selfHealing: ENV.AI_SELF_HEALING,
  },

  /** Tags for filtering test runs */
  tags: {
    smoke: '@smoke',
    regression: '@regression',
    critical: '@critical',
    flaky: '@flaky',
  },
} as const;
