import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { describe, it, expect } from 'vitest';
import webpack from 'webpack';

// webpack 5.114.1 and 5.114.4 shrank `!(a && b)` into `!a && b || !b` when `a` and `b` came
// from small functions. The other tests can't see that, because they don't shrink the code.
const source = `
function isNamed(rule) {
  return typeof rule === 'object' && rule !== null && typeof rule.name === 'string';
}
function isOurs(name) {
  return name === 'x' || name === 'y';
}
module.exports = rules => rules.filter(rule => !(isNamed(rule) && isOurs(rule.name)));
`;

function build(entry: string, outDir: string): Promise<void> {
  return new Promise((resolve, reject) => {
    webpack(
      {
        mode: 'production',
        target: 'node',
        entry,
        output: { path: outDir, filename: 'shrunk.js', library: { type: 'commonjs2' } },
      },
      (error, stats) => {
        if (error || stats?.hasErrors()) {
          reject(error ?? new Error(stats?.toString()));
        } else {
          resolve();
        }
      },
    );
  });
}

describe('Production build', () => {
  it('keeps the meaning of a negated condition when it shrinks the code', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'peacock-build-'));
    try {
      const entry = path.join(dir, 'entry.js');
      fs.writeFileSync(entry, source);
      await build(entry, dir);

      const { default: withoutOurs } = await import(path.join(dir, 'shrunk.js'));
      const others = ['text', null, { name: 1 }, { name: 'theirs' }];
      expect(withoutOurs([...others, { name: 'x' }, { name: 'y' }])).toEqual(others);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);
});
