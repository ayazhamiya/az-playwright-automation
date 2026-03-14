// src/ai/failure-analyst.ts
import * as fs from 'fs';
import { createAIClient } from './ai.client';

export interface FailureAnalysis {
  rootCause: string;
  suggestion: string;
  confidence: 'high' | 'medium' | 'low';
}

const SYSTEM_PROMPT = `You are an expert QA automation engineer specializing in Playwright test failures.

Given a failed test name, error message, and optional screenshot, identify:
1. The root cause (what actually went wrong — selector change, timing issue, data problem, etc.)
2. A specific, actionable fix

Respond ONLY with valid JSON in this exact structure:
{
  "rootCause": "Brief description of what went wrong",
  "suggestion": "Specific actionable fix for the test or the application",
  "confidence": "high" | "medium" | "low"
}

Do not include any text outside the JSON object.`;

/**
 * Analyzes a Playwright test failure using AI.
 *
 * @param testTitle     - Full test title (e.g. "Login > valid credentials")
 * @param errorMessage  - The raw error from Playwright
 * @param screenshotPath - Optional path to the failure screenshot
 */
export async function analyzeFailure(
  testTitle: string,
  errorMessage: string,
  screenshotPath?: string,
): Promise<FailureAnalysis> {
  const ai = createAIClient();

  const prompt = `Failed test: "${testTitle}"\n\nError message:\n${errorMessage.slice(0, 2000)}`;

  let response: string;

  if (screenshotPath && fs.existsSync(screenshotPath)) {
    const imageBase64 = fs.readFileSync(screenshotPath).toString('base64');
    response = await ai.completeWithImage(prompt, imageBase64, 'image/png', SYSTEM_PROMPT);
  } else {
    response = await ai.complete(prompt, SYSTEM_PROMPT);
  }

  return parseAnalysis(response);
}

function parseAnalysis(response: string): FailureAnalysis {
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON object in response');
    const parsed = JSON.parse(jsonMatch[0]) as Partial<FailureAnalysis>;
    return {
      rootCause: parsed.rootCause ?? 'Could not determine root cause',
      suggestion: parsed.suggestion ?? 'Review the error message manually',
      confidence: parsed.confidence ?? 'low',
    };
  } catch {
    return {
      rootCause: 'AI response could not be parsed',
      suggestion: 'Review the error message manually',
      confidence: 'low',
    };
  }
}
