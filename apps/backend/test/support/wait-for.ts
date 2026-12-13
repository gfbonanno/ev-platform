/**
 * Polls `check` until it returns a value other than undefined, then returns
 * that value. Throws after `timeoutMs`. Use it for work that runs after the
 * HTTP response, such as the team email.
 */
export async function waitFor<T>(
  check: () => Promise<T | undefined>,
  { timeoutMs = 5_000, intervalMs = 50, what = 'the condition' } = {},
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await check();
    if (value !== undefined) return value;
    if (Date.now() > deadline) {
      throw new Error(`Timed out after ${timeoutMs} ms waiting for ${what}.`);
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}
