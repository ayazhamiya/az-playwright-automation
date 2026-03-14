/**
 * SauceDemo Login Tests
 * Target: https://www.saucedemo.com
 *
 * These are working demo tests — run them immediately after cloning:
 *   npm test -- --project=chromium tests/ui/sauce-login.spec.ts
 */
import { test, expect } from '../../src/fixtures';

test.describe('SauceDemo — Login', () => {
  test.beforeEach(async ({ sauceLoginPage }) => {
    await sauceLoginPage.navigate();
  });

  // ─── Happy Path ────────────────────────────────────────────

  test('valid credentials redirect to inventory @smoke', async ({
    sauceLoginPage,
    page,
  }) => {
    await sauceLoginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory/);
  });

  // ─── Error Cases ───────────────────────────────────────────

  test('wrong password shows error message @smoke', async ({ sauceLoginPage }) => {
    await sauceLoginPage.login('standard_user', 'wrong_password');
    const error = await sauceLoginPage.getErrorMessage();
    expect(error).toContain('Username and password do not match');
  });

  test('locked-out user sees locked error @regression', async ({ sauceLoginPage }) => {
    await sauceLoginPage.login('locked_out_user', 'secret_sauce');
    const error = await sauceLoginPage.getErrorMessage();
    expect(error).toContain('locked out');
  });

  test('empty username shows validation error @regression', async ({ sauceLoginPage }) => {
    await sauceLoginPage.login('', 'secret_sauce');
    const error = await sauceLoginPage.getErrorMessage();
    expect(error).toContain('Username is required');
  });

  test('empty password shows validation error @regression', async ({ sauceLoginPage }) => {
    await sauceLoginPage.login('standard_user', '');
    const error = await sauceLoginPage.getErrorMessage();
    expect(error).toContain('Password is required');
  });

  test('error can be dismissed @regression', async ({ sauceLoginPage }) => {
    await sauceLoginPage.login('standard_user', 'wrong_password');
    expect(await sauceLoginPage.isErrorVisible()).toBe(true);
    await sauceLoginPage.dismissError();
    expect(await sauceLoginPage.isErrorVisible()).toBe(false);
  });
});
