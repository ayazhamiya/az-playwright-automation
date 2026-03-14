#!/usr/bin/env tsx
/**
 * scripts/elk-setup.ts
 *
 * Bootstrap the ELK stack for Playwright test result dashboards.
 *
 * What it does:
 *   1. Waits for Elasticsearch to be ready
 *   2. Creates the index template (mappings + settings)
 *   3. Waits for Kibana to be ready
 *   4. Creates the Kibana data view (index pattern)
 *   5. Imports the saved-objects bundle (dashboard + visualisations)
 *
 * Usage:
 *   npm run elk:setup
 *
 * Environment variables (all optional — defaults to localhost):
 *   ELASTICSEARCH_URL  — default http://localhost:9200
 *   KIBANA_URL         — default http://localhost:5601
 *   ELK_INDEX          — default playwright-results
 */

import * as fs from 'fs';
import * as path from 'path';

const ES_URL = process.env['ELASTICSEARCH_URL'] ?? 'http://localhost:9200';
const KIBANA_URL = process.env['KIBANA_URL'] ?? 'http://localhost:5601';
const INDEX_NAME = process.env['ELK_INDEX'] ?? 'playwright-results';
const DATA_VIEW_ID = 'playwright-results-dv';
const TEMPLATE_NAME = 'playwright-results-template';
const NDJSON_PATH = path.resolve(__dirname, '../docker/elk/kibana/dashboard.ndjson');
const INDEX_TEMPLATE_PATH = path.resolve(
  __dirname,
  '../docker/elk/elasticsearch/index-template.json',
);

// ─── Utilities ────────────────────────────────────────────────────────────────

function log(msg: string): void {
  console.log(`[elk-setup] ${msg}`);
}

function err(msg: string): void {
  console.error(`[elk-setup] ERROR: ${msg}`);
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitFor(
  label: string,
  check: () => Promise<boolean>,
  maxWaitMs = 120_000,
  intervalMs = 3_000,
): Promise<void> {
  const deadline = Date.now() + maxWaitMs;
  log(`Waiting for ${label}…`);
  while (Date.now() < deadline) {
    try {
      if (await check()) {
        log(`${label} is ready ✓`);
        return;
      }
    } catch {
      // ignore transient errors — keep polling
    }
    await sleep(intervalMs);
    process.stdout.write('.');
  }
  process.stdout.write('\n');
  throw new Error(`${label} did not become ready within ${maxWaitMs / 1000}s`);
}

// ─── Elasticsearch ────────────────────────────────────────────────────────────

async function waitForElasticsearch(): Promise<void> {
  await waitFor('Elasticsearch', async () => {
    const res = await fetch(`${ES_URL}/_cluster/health`, {
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return false;
    const body = (await res.json()) as { status: string };
    return body.status === 'green' || body.status === 'yellow';
  });
}

async function createIndexTemplate(): Promise<void> {
  const template = JSON.parse(fs.readFileSync(INDEX_TEMPLATE_PATH, 'utf-8'));
  // Adjust index_patterns to match ELK_INDEX env var
  template.index_patterns = [`${INDEX_NAME}-*`];

  const res = await fetch(`${ES_URL}/_index_template/${TEMPLATE_NAME}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(template),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Failed to create index template: ${res.status} ${body.slice(0, 300)}`);
  }
  log(`Index template "${TEMPLATE_NAME}" created ✓`);
}

// ─── Kibana ───────────────────────────────────────────────────────────────────

async function waitForKibana(): Promise<void> {
  await waitFor('Kibana', async () => {
    const res = await fetch(`${KIBANA_URL}/api/status`, {
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return false;
    const body = (await res.json()) as { status?: { overall?: { level?: string } } };
    return body.status?.overall?.level === 'available';
  });
}

async function createDataView(): Promise<void> {
  const payload = {
    data_view: {
      id: DATA_VIEW_ID,
      title: `${INDEX_NAME}-*`,
      timeFieldName: '@timestamp',
      name: 'Playwright Results',
    },
    override: true,
  };

  const res = await fetch(`${KIBANA_URL}/api/data_views/data_view`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'kbn-xsrf': 'playwright-elk-setup',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Failed to create data view: ${res.status} ${body.slice(0, 300)}`);
  }
  log(`Data view "${DATA_VIEW_ID}" (${INDEX_NAME}-*) created ✓`);
}

async function importSavedObjects(): Promise<void> {
  const ndjson = fs.readFileSync(NDJSON_PATH, 'utf-8');

  // Replace the hardcoded data view ID in the NDJSON with the one derived from ELK_INDEX
  const adjusted = ndjson.replaceAll(
    '"playwright-results-dv"',
    JSON.stringify(DATA_VIEW_ID),
  );

  const blob = new Blob([adjusted], { type: 'application/ndjson' });
  const form = new FormData();
  form.append('file', blob, 'dashboard.ndjson');

  const res = await fetch(
    `${KIBANA_URL}/api/saved_objects/_import?overwrite=true`,
    {
      method: 'POST',
      headers: { 'kbn-xsrf': 'playwright-elk-setup' },
      body: form,
    },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Failed to import saved objects: ${res.status} ${body.slice(0, 300)}`);
  }

  const result = (await res.json()) as {
    success: boolean;
    successCount: number;
    errors?: unknown[];
  };

  if (!result.success && result.errors && result.errors.length > 0) {
    err(`Import had errors: ${JSON.stringify(result.errors).slice(0, 500)}`);
  } else {
    log(`Imported ${result.successCount} saved objects (dashboard + visualisations) ✓`);
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   Playwright ELK Stack Setup             ║');
  console.log('╚══════════════════════════════════════════╝\n');

  log(`Elasticsearch: ${ES_URL}`);
  log(`Kibana:        ${KIBANA_URL}`);
  log(`Index prefix:  ${INDEX_NAME}-YYYY-MM\n`);

  try {
    // Step 1 — Elasticsearch
    await waitForElasticsearch();
    await createIndexTemplate();

    // Step 2 — Kibana
    await waitForKibana();
    await createDataView();
    await importSavedObjects();

    console.log('\n╔══════════════════════════════════════════╗');
    console.log('║   Setup complete!                        ║');
    console.log('╚══════════════════════════════════════════╝\n');
    log(`Dashboard: ${KIBANA_URL}/app/dashboards`);
    log('Search for "Playwright Test Results" to find your dashboard.\n');
    log('Next steps:');
    log('  1. Enable ELK in .env:  ELK_ENABLED=true');
    log('  2. Run your tests:      npm test');
    log('  3. Refresh the dashboard in Kibana to see results.\n');
  } catch (error) {
    err(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
