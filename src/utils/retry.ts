// src/utils/retry.ts

/**
 * Retries an async function on failure with exponential back-off.
 *
 * @param fn       - The async function to retry
 * @param attempts - Maximum number of attempts (default: 3)
 * @param delayMs  - Base delay between attempts in ms (doubles each attempt)
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  attempts = 3,
  delayMs = 1000,
): Promise<T> {
  let lastError: Error = new Error('Unknown error');

  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (i < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (i + 1)));
      }
    }
  }

  throw lastError;
}
