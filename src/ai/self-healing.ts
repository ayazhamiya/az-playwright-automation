// src/ai/self-healing.ts
import type { Page, Locator } from '@playwright/test';
import { createAIClient } from './ai.client';
import { createLogger } from '../utils/logger';

const log = createLogger('SelfHealing');

/** Maximum characters of accessibility snapshot sent to AI */
const MAX_SNAPSHOT_CHARS = 8_000;

const SYSTEM_PROMPT = `You are a Playwright expert specializing in robust element selectors.

Given an accessibility snapshot and a broken selector, suggest 3 alternative Playwright locator strings.
Prefer this priority order:
  1. Role-based: getByRole('button', { name: '...' })
  2. Test ID: locator('[data-testid="..."]')
  3. Label-based: getByLabel('...')
  4. Text-based: getByText('...')
  5. CSS: locator('css-selector')

Respond ONLY with a JSON array of 3 strings using these exact method names (no "page." prefix).
Example: ["getByRole('button', { name: 'Login' })", "locator('[data-testid=\"login-btn\"]')", "getByText('Login')"]

No explanation, no markdown — just the JSON array.`;

/**
 * Builds a Playwright Locator from an AI-suggested selector string
 * without using eval(). Only whitelisted locator factories are allowed.
 */
function buildLocator(page: Page, selector: string): Locator | null {
  // getByRole('role', { name: 'text' })
  const roleMatch = selector.match(/^getByRole\(\s*'([^']+)'\s*(?:,\s*\{[^}]*name:\s*'([^']+)'[^}]*\})?\s*\)/);
  if (roleMatch) {
    const [, role, name] = roleMatch;
    return name
      ? page.getByRole(role as Parameters<Page['getByRole']>[0], { name })
      : page.getByRole(role as Parameters<Page['getByRole']>[0]);
  }

  // getByLabel('text')
  const labelMatch = selector.match(/^getByLabel\(\s*'([^']+)'\s*\)/);
  if (labelMatch) return page.getByLabel(labelMatch[1]);

  // getByText('text')
  const textMatch = selector.match(/^getByText\(\s*'([^']+)'\s*\)/);
  if (textMatch) return page.getByText(textMatch[1]);

  // getByPlaceholder('text')
  const placeholderMatch = selector.match(/^getByPlaceholder\(\s*'([^']+)'\s*\)/);
  if (placeholderMatch) return page.getByPlaceholder(placeholderMatch[1]);

  // getByTestId('id')
  const testIdMatch = selector.match(/^getByTestId\(\s*'([^']+)'\s*\)/);
  if (testIdMatch) return page.getByTestId(testIdMatch[1]);

  // locator('css-or-xpath')  — only allow safe selector strings (no JS expressions)
  const locatorMatch = selector.match(/^locator\(\s*'([^']+)'\s*\)/);
  if (locatorMatch) {
    const css = locatorMatch[1];
    // Reject anything that looks like a JS expression
    if (!/[();{}]/.test(css)) return page.locator(css);
  }

  return null;
}

/**
 * Self-healing locator: when a locator fails to find an element,
 * this function asks Claude for alternative selectors and tries them.
 *
 * Usage in page objects:
 *   const el = await healLocator(this.page, this.submitButton, 'submit button');
 *
 * @param page        - Playwright Page instance
 * @param locator     - The locator that failed
 * @param description - Human-readable description of the element
 */
export async function healLocator(
  page: Page,
  locator: Locator,
  description: string,
): Promise<Locator> {
  const originalSelector = locator.toString();
  log.info(`Attempting to heal: "${originalSelector}" (${description})`);

  const ai = createAIClient();

  // Use accessibility snapshot — far more signal-dense than raw HTML
  const snapshot = await page.accessibility.snapshot();
  const snapshotText = JSON.stringify(snapshot, null, 2).slice(0, MAX_SNAPSHOT_CHARS);

  const prompt = `The following Playwright locator no longer works:
  Broken selector: ${originalSelector}
  Element description: "${description}"

Accessibility snapshot (may be truncated):
${snapshotText}

Suggest 3 alternative Playwright locator strings for this element.`;

  const response = await ai.complete(prompt, SYSTEM_PROMPT, 512);
  const alternatives = parseAlternatives(response);

  for (const selector of alternatives) {
    try {
      const candidate = buildLocator(page, selector.trim());
      if (!candidate) {
        log.warn(`Skipping unrecognized selector format: "${selector}"`);
        continue;
      }
      await candidate.waitFor({ state: 'visible', timeout: 3000 });
      log.info(`Healed: "${originalSelector}" → "${selector}"`);
      return candidate;
    } catch {
      // Try next alternative
    }
  }

  throw new Error(
    `[SelfHealing] Could not find a working alternative for: "${originalSelector}" (${description})`,
  );
}

function parseAlternatives(response: string): string[] {
  try {
    const jsonMatch = response.match(/\[[\s\S]*?\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]) as string[];
  } catch {
    return [];
  }
}
