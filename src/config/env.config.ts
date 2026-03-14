// src/config/env.config.ts
import { config as dotenvConfig } from 'dotenv';
import * as path from 'path';
import { EnvSchema, type EnvConfig } from '../types/env.types';

function loadEnvConfig(): EnvConfig {
  // Step 1: Load .env into process.env
  const envPath = path.resolve(process.cwd(), '.env');
  dotenvConfig({ path: envPath });

  // Step 2: Load environment-specific overrides
  const appEnv = process.env.APP_ENV || 'local';
  const overrides = [
    `.env.local`,
    `.env.${appEnv}`,
    `.env.${appEnv}.local`,
  ];

  overrides.forEach((file) => {
    dotenvConfig({
      path: path.resolve(process.cwd(), file),
      override: true,
    });
  });

  // Step 3: Validate
  const result = EnvSchema.safeParse(process.env);

  if (result.success === false) {
    const formatted = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    console.error('\n══════════════════════════════════════════');
    console.error('   ENVIRONMENT CONFIGURATION ERROR');
    console.error('══════════════════════════════════════════\n');
    console.error(formatted);
    throw new Error('Invalid environment configuration.');
  }

  return result.data;
}

export const ENV: EnvConfig = loadEnvConfig();