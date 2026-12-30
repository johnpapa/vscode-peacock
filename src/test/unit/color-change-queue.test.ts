import { describe, expect, it } from 'vitest';

import { runColorChange } from '../../color-change-queue';

describe('Color change queue', () => {
  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  it('runs changes one at a time, in order', async () => {
    const steps: string[] = [];
    const change = (name: string, ms: number) =>
      runColorChange(async () => {
        steps.push(`${name} starts`);
        await wait(ms);
        steps.push(`${name} ends`);
      });

    await Promise.all([change('first', 10), change('second', 0)]);

    expect(steps).toEqual(['first starts', 'first ends', 'second starts', 'second ends']);
  });

  it('keeps going after a change fails, and tells only its caller', async () => {
    const failing = runColorChange(() => Promise.reject(new Error('Unable to write settings')));
    const next = runColorChange(async () => 'done');

    await expect(failing).rejects.toThrow('Unable to write settings');
    await expect(next).resolves.toBe('done');
  });
});
