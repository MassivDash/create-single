import { describe, expect, it } from 'vitest';
import { helpText, nextSteps } from './messages.ts';

describe('helpText', () => {
  it('shows usage, templates and the version', () => {
    const text = helpText('1.2.3');
    expect(text).toContain('npm create single@latest <name>');
    expect(text).toContain('vanilla, react, svelte, vue');
    expect(text).toContain('1.2.3');
  });
});

describe('nextSteps', () => {
  it('lists cd, dev and build, plus install when it was skipped', () => {
    expect(nextSteps({ name: 'r', install: true })).toEqual([
      'cd r',
      'npm run dev',
      'npm run build   # → dist/index.html',
    ]);
    expect(nextSteps({ name: 'r', install: false })).toEqual([
      'cd r',
      'npm install',
      'npm run dev',
      'npm run build   # → dist/index.html',
    ]);
  });
});
