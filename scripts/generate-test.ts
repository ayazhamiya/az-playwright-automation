#!/usr/bin/env tsx
/**
 * AI Test Generator Script
 *
 * Usage:
 *   npm run ai:generate-test -- --url https://www.saucedemo.com
 *   npm run ai:generate-test -- --story "User adds a product to cart and checks out"
 *   npm run ai:generate-test -- --url https://example.com --output tests/ui/example.spec.ts
 */
import * as fs from 'fs';
import * as path from 'path';
import { generateTest } from '../src/ai/test-generator';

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

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const { url, story, output, name } = args;

  if (!url && !story) {
    console.error('Error: Provide --url <url> or --story "<story>"');
    console.error('');
    console.error('Examples:');
    console.error('  npm run ai:generate-test -- --url https://www.saucedemo.com');
    console.error('  npm run ai:generate-test -- --story "User logs in and views products"');
    console.error(
      '  npm run ai:generate-test -- --url https://example.com --output tests/ui/example.spec.ts',
    );
    process.exit(1);
  }

  const content = await generateTest({ url, story, name });

  // Determine output path
  let outputPath: string;
  if (output) {
    outputPath = output;
  } else {
    const timestamp = Date.now();
    const safeName = name ?? (url ? new URL(url).hostname.replace(/\./g, '-') : 'generated');
    outputPath = `tests/ai-generated/${safeName}-${timestamp}.spec.ts`;
  }

  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(outputPath, content);
  console.log(`\n✓ Test file written to: ${outputPath}`);
}

main().catch((err: Error) => {
  console.error('Error:', err.message);
  process.exit(1);
});
