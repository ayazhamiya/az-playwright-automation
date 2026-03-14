// src/reporters/elk.reporter.ts
import type {
  Reporter,
  TestCase,
  TestResult,
  FullConfig,
  FullResult,
  Suite,
} from '@playwright/test/reporter';
import { execSync } from 'child_process';
import * as crypto from 'crypto';
import { createLogger } from '../utils/logger';
import { TestConfig } from '../config/test.config';
import type { TestResultDocument, ElkBulkOpHeader } from '../types/elk.types';

const log = createLogger('ElkReporter');

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGitInfo(): { branch: string; commit: string } {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { stdio: 'pipe' })
      .toString()
      .trim();
    const commit = execSync('git rev-parse --short HEAD', { stdio: 'pipe' })
      .toString()
      .trim();
    return { branch, commit };
  } catch {
    return { branch: 'unknown', commit: 'unknown' };
  }
}

function extractTags(testCase: TestCase): string[] {
  const tags = new Set<string>();
  // Tags embedded in title as @tag
  const titleTags = testCase.title.match(/@\w+/g) ?? [];
  titleTags.forEach(t => tags.add(t));
  // Playwright annotations with type starting with @
  testCase.annotations.forEach(a => {
    if (a.type.startsWith('@')) tags.add(a.type);
  });
  return [...tags];
}

function extractSuite(testCase: TestCase): string {
  const parts: string[] = [];
  let s: Suite | undefined = testCase.parent;
  while (s && s.type !== 'root') {
    if (s.title) parts.unshift(s.title);
    s = s.parent;
  }
  return parts.join(' > ');
}

// ─── Reporter ─────────────────────────────────────────────────────────────────

class ElkReporter implements Reporter {
  private readonly runId: string = crypto.randomUUID();
  private readonly runStartedAt: string = new Date().toISOString();
  private readonly git = getGitInfo();
  private readonly docs: TestResultDocument[] = [];
  private config!: FullConfig;

  onBegin(config: FullConfig): void {
    this.config = config;
    log.info(`ELK reporter ready — run_id: ${this.runId}`);
  }

  onTestEnd(testCase: TestCase, result: TestResult): void {
    const doc: TestResultDocument = {
      '@timestamp': new Date(result.startTime).toISOString(),

      run_id: this.runId,
      run_started_at: this.runStartedAt,

      test_title: testCase.title,
      test_file: testCase.location.file.replace(process.cwd() + '/', ''),
      suite: extractSuite(testCase),

      status: result.status,
      duration_ms: result.duration,
      browser: testCase.parent?.project()?.name ?? 'unknown',
      environment: process.env['APP_ENV'] ?? 'development',
      tags: extractTags(testCase),

      error_message: result.errors[0]?.message?.slice(0, 2_000),
      error_stack: result.errors[0]?.stack?.slice(0, 4_000),

      retry: result.retry,
      attempt: result.retry + 1,

      git_branch: this.git.branch,
      git_commit: this.git.commit,
      ci: !!process.env['CI'],
      workers: this.config.workers ?? 1,
    };
    this.docs.push(doc);
  }

  async onEnd(_result: FullResult): Promise<void> {
    if (this.docs.length === 0) return;

    const runFinishedAt = new Date().toISOString();
    for (const doc of this.docs) {
      doc.run_finished_at = runFinishedAt;
    }

    const esUrl = TestConfig.elk.elasticsearch;
    const index = TestConfig.elk.index;
    // Append YYYY-MM so indices rotate monthly and are easy to manage
    const monthSuffix = new Date().toISOString().slice(0, 7); // "YYYY-MM"
    const indexName = `${index}-${monthSuffix}`;

    // Build NDJSON body for the /_bulk API
    const lines: string[] = [];
    for (const doc of this.docs) {
      const header: ElkBulkOpHeader = { index: { _index: indexName } };
      lines.push(JSON.stringify(header));
      lines.push(JSON.stringify(doc));
    }
    const body = lines.join('\n') + '\n';

    try {
      log.info(`Indexing ${this.docs.length} results → ${esUrl}/${indexName}`);

      const response = await fetch(`${esUrl}/_bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-ndjson' },
        body,
        signal: AbortSignal.timeout(15_000),
      });

      if (!response.ok) {
        const text = await response.text();
        log.warn(`Elasticsearch returned HTTP ${response.status}: ${text.slice(0, 300)}`);
        return;
      }

      const json = (await response.json()) as { errors: boolean; items: unknown[] };
      if (json.errors) {
        log.warn('Some documents failed to index — check Elasticsearch logs for details');
      } else {
        log.info(`Indexed ${this.docs.length} results (run_id: ${this.runId})`);
        log.info(`Dashboard: ${TestConfig.elk.kibana}/app/dashboards`);
      }
    } catch (error) {
      // ELK indexing is non-blocking — a failure never fails the test run
      const message = error instanceof Error ? error.message : String(error);
      log.warn(`Failed to reach Elasticsearch (${message}) — results not indexed`);
      log.warn('Run "npm run elk:up" to start the ELK stack');
    }
  }

  printsToStdio(): boolean {
    return false;
  }
}

export default ElkReporter;
