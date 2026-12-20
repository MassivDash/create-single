import { describe, expect, it } from 'vitest';
import { tarballUrl } from './templates.ts';

describe('tarballUrl', () => {
  it('maps vanilla to the main branch', () => {
    expect(tarballUrl('vanilla')).toBe(
      'https://codeload.github.com/MassivDash/single/tar.gz/refs/heads/main',
    );
  });

  it('maps framework templates to their branch', () => {
    expect(tarballUrl('svelte')).toBe(
      'https://codeload.github.com/MassivDash/single/tar.gz/refs/heads/svelte',
    );
  });
});
