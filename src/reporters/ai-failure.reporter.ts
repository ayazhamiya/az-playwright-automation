// src/reporters/ai-failure.reporter.ts
import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
} from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';
import { analyzeFailure } from '../ai/failure-analyst';
import type { FailureAnalysis } from '../ai/failure-analyst';

interface AnalysisRecord {
  test: string;
  file: string;
  status: string;
  error: string;
  analysis: FailureAnalysis;
  timestamp: string;
}

/**
 * AI-powered Playwright reporter.
 * On test failure, sends the error + screenshot to Claude for root-cause analysis.
 *
 * Enable via env: AI_FAILURE_ANALYSIS=true
 *
 * Output: reports/ai-analysis.json + console summary
 */
class AIFailureReporter implements Reporter {
  private readonly analyses: AnalysisRecord[] = [];

  async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
    if (result.status !== 'failed' && result.status !== 'timedOut') return;

    const error = result.errors[0];
    if (!error) return;

    const errorMessage = error.message ?? String(error);
    const screenshotAttachment = result.attachments.find(
      (a) => a.name === 'screenshot' && a.path,
    );

    try {
      const analysis = await analyzeFailure(
        test.title,
        errorMessage,
        screenshotAttachment?.path,
      );

      const record: AnalysisRecord = {
        test: test.titlePath().join(' › '),
        file: test.location.file,
        status: result.status,
        error: errorMessage.split('\n')[0].slice(0, 200),
        analysis,
        timestamp: new Date().toISOString(),
      };

      this.analyses.push(record);

      console.log(`\n  🤖 AI Analysis: ${record.test}`);
      console.log(`     Root Cause : ${analysis.rootCause}`);
      console.log(`     Suggestion : ${analysis.suggestion}`);
      console.log(`     Confidence : ${analysis.confidence}\n`);
    } catch (err) {
      console.warn(`  [AIReporter] Analysis failed: ${(err as Error).message}`);
    }
  }

  async onEnd(_result: FullResult): Promise<void> {
    if (this.analyses.length === 0) return;

    const reportsDir = 'reports';
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    const outputPath = path.join(reportsDir, 'ai-analysis.json');
    fs.writeFileSync(outputPath, JSON.stringify({ analyses: this.analyses }, null, 2));
    console.log(`\n  [AIReporter] Analysis report: ${outputPath}`);
  }

  printsToStdio(): boolean {
    return true;
  }
}

export default AIFailureReporter;
