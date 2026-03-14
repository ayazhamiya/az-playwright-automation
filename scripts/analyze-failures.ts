#!/usr/bin/env tsx
/**
 * AI Failure Analyzer Script
 *
 * Analyzes a Playwright test failure on-demand.
 *
 * Usage:
 *   npm run ai:analyze -- --error "TimeoutError: Timeout 15000ms exceeded"
 *   npm run ai:analyze -- --test "Login > should show error" --error "Element not found"
 *   npm run ai:analyze -- --screenshot test-results/my-test/screenshot.png --error "..."
 *
 * Or pipe from a failure log:
 *   cat error.txt | npm run ai:analyze
 */
import * as fs from 'fs';
import * as readline from 'readline';
import { analyzeFailure } from '../src/ai/failure-analyst';

function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      args[argv[i].slice(2)] = argv[i + 1] ?? '';
      i++;
    }
  }
  return args;
}

async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) return '';
  const rl = readline.createInterface({ input: process.stdin });
  const lines: string[] = [];
  for await (const line of rl) {
    lines.push(line);
  }
  return lines.join('\n');
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const stdin = await readStdin();

  const errorMessage = args.error ?? stdin;
  const testTitle = args.test ?? 'Unknown Test';
  const screenshotPath = args.screenshot;

  if (!errorMessage) {
    console.error('Error: Provide --error "<message>" or pipe error text via stdin');
    console.error('');
    console.error('Examples:');
    console.error('  npm run ai:analyze -- --error "TimeoutError: Timeout 15000ms exceeded"');
    console.error('  npm run ai:analyze -- --test "Login test" --error "Element not found"');
    console.error('  npm run ai:analyze -- --screenshot test-results/screenshot.png --error "..."');
    process.exit(1);
  }

  if (screenshotPath && !fs.existsSync(screenshotPath)) {
    console.warn(`Warning: Screenshot not found at: ${screenshotPath}`);
  }

  console.log(`\nAnalyzing failure for: "${testTitle}"\n`);

  const analysis = await analyzeFailure(testTitle, errorMessage, screenshotPath);

  console.log('─'.repeat(60));
  console.log(`Root Cause : ${analysis.rootCause}`);
  console.log(`Suggestion : ${analysis.suggestion}`);
  console.log(`Confidence : ${analysis.confidence}`);
  console.log('─'.repeat(60));
}

main().catch((err: Error) => {
  console.error('Error:', err.message);
  process.exit(1);
});
