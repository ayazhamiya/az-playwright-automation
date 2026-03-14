// src/types/elk.types.ts

/** Shape of a single test result document indexed into Elasticsearch. */
export interface TestResultDocument {
  /** ISO-8601 timestamp of when the test started (Kibana time field) */
  '@timestamp': string;

  /** UUID generated once per playwright run — groups all tests in a run */
  run_id: string;
  /** ISO-8601 timestamp of when the entire run started */
  run_started_at: string;
  /** ISO-8601 timestamp of when the entire run finished (set on onEnd) */
  run_finished_at?: string;

  /** Test title (without suite prefix) */
  test_title: string;
  /** Relative path of the spec file from project root */
  test_file: string;
  /** Full suite hierarchy joined by " > " */
  suite: string;

  /** Playwright result status */
  status: 'passed' | 'failed' | 'skipped' | 'interrupted' | 'timedOut';
  /** Test duration in milliseconds */
  duration_ms: number;

  /** Playwright project name (chromium, firefox, webkit, api, …) */
  browser: string;
  /** APP_ENV value: development | staging | production */
  environment: string;
  /** Tags extracted from test title (@smoke, @regression, …) */
  tags: string[];

  /** First error message truncated to 2 000 chars */
  error_message?: string;
  /** Full error stack truncated to 4 000 chars (not indexed, stored only) */
  error_stack?: string;

  /** Retry index (0 = first attempt) */
  retry: number;
  /** Human-friendly attempt number (retry + 1) */
  attempt: number;

  /** Current git branch name */
  git_branch: string;
  /** Short git commit SHA */
  git_commit: string;
  /** Whether running in CI (process.env.CI is truthy) */
  ci: boolean;
  /** Number of Playwright workers for this run */
  workers: number;
}

/** Elasticsearch bulk API operation header */
export interface ElkBulkOpHeader {
  index: { _index: string };
}

/** Interleaved array for Elasticsearch /_bulk body */
export type ElkBulkBody = (ElkBulkOpHeader | TestResultDocument)[];
