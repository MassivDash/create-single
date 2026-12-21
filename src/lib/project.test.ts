import { describe, expect, it } from 'vitest';
import { prepareProject } from './project.ts';
import type { TarEntry } from './tar.ts';

const enc = new TextEncoder();
const file = (path: string, content = ''): TarEntry => ({
  path,
  type: 'file',
  mode: 0o644,
  data: enc.encode(content),
});
const dir = (path: string): TarEntry => ({
  path,
  type: 'directory',
  mode: 0o755,
  data: new Uint8Array(),
});
const pkg = JSON.stringify({ name: 'single', version: '0.1.0' }, null, 2);

describe('prepareProject', () => {
  it('strips the archive folder and drops the template-only skills/ folder', () => {
    const out = prepareProject(
      [
        dir('single-main/'),
        file('single-main/index.html'),
        dir('single-main/skills/'),
        file('single-main/skills/single/SKILL.md'),
      ],
      'my-report',
    );
    expect(out.map((e) => e.path)).toEqual(['index.html']);
  });

  it("drops the template's own GitHub workflows, PR template and contributor guide", () => {
    const out = prepareProject(
      [
        file('single-main/.github/workflows/ci.yml'),
        file('single-main/.github/pull_request_template.md'),
        dir('single-main/.github/'),
        file('single-main/CONTRIBUTING.md'),
        file('single-main/src/github.ts'),
      ],
      'my-report',
    );
    expect(out.map((e) => e.path)).toEqual(['src/github.ts']);
  });

  it('renames the package and resets its version', () => {
    const [entry] = prepareProject([file('single-main/package.json', pkg)], 'my-report');
    expect(JSON.parse(new TextDecoder().decode(entry?.data))).toEqual({
      name: 'my-report',
      version: '0.0.0',
    });
  });

  it('refuses entries that would escape the project folder', () => {
    for (const bad of ['single-main/../evil', 'single-main//etc/passwd', 'single-main/a/../../b']) {
      expect(() => prepareProject([file(bad)], 'x')).toThrow('Unsafe path in archive');
    }
  });
});
