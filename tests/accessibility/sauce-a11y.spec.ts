/**
 * Accessibility Tests — SauceDemo
 * Uses axe-core to scan for WCAG violations.
 *
 * Run with: npm test -- tests/accessibility/
 */
import { test, expect } from '../../src/fixtures';
import AxeBuilder from '@axe-core/playwright';

test.describe('SauceDemo — Accessibility', () => {
  test('login page has no critical axe violations @regression', async ({
    sauceLoginPage,
    page,
  }) => {
    await sauceLoginPage.navigate();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const criticalViolations = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );

    if (criticalViolations.length > 0) {
      const report = criticalViolations
        .map((v) => `[${v.impact}] ${v.id}: ${v.description}`)
        .join('\n');
      console.warn(`\nAccessibility violations found:\n${report}`);
    }

    expect(criticalViolations).toHaveLength(0);
  });

  test('products page has no critical axe violations @regression', async ({
    sauceLoginPage,
    sauceProductsPage,
    page,
  }) => {
    await sauceLoginPage.navigate();
    await sauceLoginPage.login('standard_user', 'secret_sauce');
    await expect(sauceProductsPage.productList).toBeVisible();

    // select-name: SauceDemo's sort dropdown lacks a label — known third-party issue
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(['select-name'])
      .analyze();

    const criticalViolations = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );

    if (criticalViolations.length > 0) {
      const report = criticalViolations
        .map((v) => `[${v.impact}] ${v.id}: ${v.description} (${v.nodes.length} element(s))`)
        .join('\n');
      console.warn(`\nAccessibility violations found:\n${report}`);
    }

    expect(criticalViolations).toHaveLength(0);
  });
});
