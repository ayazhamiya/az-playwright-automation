// src/types/page.types.ts

/** Options for page action methods */
export interface ActionOptions {
  timeout?: number;
  force?: boolean;
  noWaitAfter?: boolean;
  /** When true, the filled value is redacted from logs (use for passwords, tokens) */
  sensitive?: boolean;
}

/** Options for navigation methods */
export interface NavigationOptions {
  timeout?: number;
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit';
}

/** Standard select option */
export interface SelectOption {
  label?: string;
  value?: string;
  index?: number;
}

/** Page metadata for reporting */
export interface PageMeta {
  name: string;
  path: string;
  description?: string;
}