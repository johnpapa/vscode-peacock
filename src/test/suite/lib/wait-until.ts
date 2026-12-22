/**
 * Resolves as soon as `condition` is true, checking every few milliseconds.
 * Gives up quietly after `timeoutMs`, so that the assertion after it reports
 * the actual and expected values. The default stays below Mocha's 7500ms test
 * timeout.
 */
export async function waitUntil(condition: () => boolean, timeoutMs = 5000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!condition() && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}
