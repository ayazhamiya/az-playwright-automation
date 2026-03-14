/**
 * Self-Healing Locator Demo
 *
 * This test demonstrates how the AI self-healing locator works.
 * It intentionally uses a broken selector, then lets AI find the real element.
 *
 * Requires: ANTHROPIC_API_KEY and AI_SELF_HEALING=true in .env
 * Run with: npm test -- tests/ai/self-healing.spec.ts
 */
import { test, expect } from '../../src/fixtures';
import { healLocator } from '../../src/ai/self-healing';
import { TestConfig } from '../../src/config/test.config';

test.describe('AI Self-Healing Locator Demo', () => {
  test.skip(
    !TestConfig.ai.selfHealing || !TestConfig.ai.apiKey,
    'Set AI_SELF_HEALING=true and ANTHROPIC_API_KEY to run this demo',
  );

  test('heals a broken username input locator on SauceDemo @smoke', async ({
    sauceLoginPage,
    page,
  }) => {
    await sauceLoginPage.navigate();

    // Intentionally broken selector — this data-testid does not exist on SauceDemo
    const brokenLocator = page.locator('[data-testid="username-field-broken"]');

    // AI will analyze the page DOM and find the real input
    const healedLocator = await healLocator(page, brokenLocator, 'username input field');

    // Verify the healed locator actually works
    await healedLocator.fill('standard_user');
    await expect(healedLocator).toHaveValue('standard_user');
  });
});
