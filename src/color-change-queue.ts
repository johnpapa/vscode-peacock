let lastChange: Promise<unknown> = Promise.resolve();

/**
 * Runs color changes one at a time, in the order they were asked for. Every change reads the
 * settings and then writes them, so two at once can undo each other.
 *
 * Don't call this inside another change: the inner one would wait for the outer one forever.
 * Don't wait for the user inside one either, because every other change waits too.
 */
export function runColorChange<T>(change: () => Promise<T>): Promise<T> {
  const result = lastChange.then(change);
  // A change that fails must not stop the ones after it. The caller still gets the error.
  lastChange = result.catch(() => undefined);
  return result;
}
