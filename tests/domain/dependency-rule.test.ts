import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DOMAIN_DIR = join(__dirname, '..', '..', 'src', 'domain');

const FORBIDDEN_PATTERNS = [
  /from\s+['"][^'"]*\/infrastructure\//,
  /from\s+['"][^'"]*\/application\//,
  /from\s+['"]@\/infrastructure\//,
  /from\s+['"]@\/application\//,
  /from\s+['"]\.\.\/\.\.\/infrastructure\//,
  /from\s+['"]\.\.\/\.\.\/application\//,
  /from\s+['"]next(\/|['"])/,
  /from\s+['"]next-[^'"]+['"]/,
];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const s = statSync(full);
    if (s.isDirectory()) {
      out.push(...walk(full));
    } else if (full.endsWith('.ts')) {
      out.push(full);
    }
  }
  return out;
}

describe('Domain layer dependency rule (AC a826c3a33fa3)', () => {
  it('no file in src/domain/ imports from infrastructure/, application/, or Next.js', () => {
    const files = walk(DOMAIN_DIR);
    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const file of files) {
      const src = readFileSync(file, 'utf8');
      for (const pat of FORBIDDEN_PATTERNS) {
        if (pat.test(src)) {
          violations.push(`${file} matches ${pat}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
