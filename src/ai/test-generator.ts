// src/ai/test-generator.ts
import { createAIClient } from './ai.client';

export interface GenerateTestOptions {
  /** URL of the page to generate tests for */
  url?: string;
  /** Plain-English description of the test scenario */
  story?: string;
  /** Name for the generated spec file (without extension) */
  name?: string;
}

const SYSTEM_PROMPT = `You are an expert Playwright TypeScript test automation engineer.
Generate a complete, runnable Playwright test file following these conventions:

IMPORTS:
  import { test, expect } from '../src/fixtures';
  // or relative path depending on location

PAGE OBJECTS:
  - Use page objects from fixtures: { sauceLoginPage, sauceProductsPage, sauceCartPage, loginPage, homePage }
  - Or use 'page' directly for custom pages

TEST STRUCTURE:
  test.describe('Feature Name', () => {
    test('should do something @smoke', async ({ page }) => {
      // arrange
      // act
      // assert
    });
  });

TAGGING: Add @smoke to critical paths, @regression to detailed flows.

ASSERTIONS: Use Playwright's expect() — toHaveURL, toHaveText, toBeVisible, toHaveCount, etc.

STYLE:
  - Clear test names (should + verb + outcome)
  - One assertion per test when possible
  - Use await for all async operations
  - No hard-coded waits (use waitFor patterns)

Generate ONLY the TypeScript file content. No markdown, no explanation outside the code.`;

/**
 * Generates a Playwright test file from a URL or user story.
 * Streams output to stdout while building the result.
 */
export async function generateTest(options: GenerateTestOptions): Promise<string> {
  const { url, story, name } = options;

  if (!url && !story) {
    throw new Error('Provide either a --url or --story to generate tests from.');
  }

  const ai = createAIClient();

  let prompt: string;
  if (url) {
    prompt = `Generate comprehensive Playwright tests for the page at: ${url}

Include tests for:
- Page loads successfully
- Key interactive elements (forms, buttons, navigation)
- Happy path user flows
- Basic error/validation scenarios

File name suggestion: ${name ?? new URL(url).hostname.replace(/\./g, '-')}.spec.ts`;
  } else {
    prompt = `Generate Playwright tests for this user story:

"${story}"

Include all relevant test scenarios covering the acceptance criteria.
File name suggestion: ${name ?? 'generated'}.spec.ts`;
  }

  console.log('\n=== Generating test file ===\n');
  const content = await ai.stream(prompt, SYSTEM_PROMPT, 8192);
  return content;
}
