import { describe, expect, it, vi } from 'vitest';
import type { Options } from './args.ts';
import { type CreateDeps, createProject } from './create.ts';
import { makeTar } from './test-helpers.ts';

const archive = makeTar([
  { path: 'single-main/', type: '5', mode: 0o755 },
  { path: 'single-main/package.json', content: '{"name":"single"}' },
  { path: 'single-main/src/', type: '5', mode: 0o755 },
  { path: 'single-main/src/app.ts', content: 'export {}' },
]);

function fakeDeps(overrides: Partial<CreateDeps> = {}) {
  const writes: Record<string, string> = {};
  const deps: CreateDeps = {
    exists: () => false,
    download: vi.fn(async () => archive),
    mkdir: vi.fn(),
    writeFile: (path, data) => {
      writes[path] = new TextDecoder().decode(data);
    },
    run: vi.fn(async () => {}),
    log: vi.fn(),
    ...overrides,
  };
  return { deps, writes };
}

const options: Options = { name: 'my-report', template: 'vanilla', install: true, git: true };

describe('createProject', () => {
  it('downloads the template branch and writes the project into the named folder', async () => {
    const { deps, writes } = fakeDeps();
    await createProject(options, deps);
    expect(deps.download).toHaveBeenCalledWith(
      'https://codeload.github.com/MassivDash/single/tar.gz/refs/heads/main',
    );
    expect(deps.mkdir).toHaveBeenCalledWith('my-report/src');
    expect(writes['my-report/src/app.ts']).toBe('export {}');
    expect(JSON.parse(writes['my-report/package.json'] ?? '')).toMatchObject({ name: 'my-report' });
  });

  it('runs git init before npm install, so the git hooks get installed', async () => {
    const { deps } = fakeDeps();
    await createProject(options, deps);
    expect(vi.mocked(deps.run).mock.calls).toEqual([
      ['git', ['init', '-q', '-b', 'main'], 'my-report'],
      ['npm', ['install'], 'my-report'],
    ]);
  });

  it('skips git and install when asked', async () => {
    const { deps } = fakeDeps();
    await createProject({ ...options, install: false, git: false }, deps);
    expect(deps.run).not.toHaveBeenCalled();
  });

  it('refuses to overwrite an existing folder, before downloading anything', async () => {
    const { deps } = fakeDeps({ exists: () => true });
    await expect(createProject(options, deps)).rejects.toThrow(
      'Folder "my-report" already exists.',
    );
    expect(deps.download).not.toHaveBeenCalled();
  });

  it('keeps going with a warning when git or npm fails, and reports it', async () => {
    const { deps } = fakeDeps({ run: vi.fn(async () => Promise.reject(new Error('not found'))) });
    const result = await createProject(options, deps);
    expect(result).toEqual({ installed: false });
    expect(deps.log).toHaveBeenCalledWith('⚠ git init failed (not found). Run it yourself later.');
    expect(deps.log).toHaveBeenCalledWith(
      '⚠ npm install failed (not found). Run it yourself in my-report.',
    );
  });

  it('reports a successful install', async () => {
    const { deps } = fakeDeps();
    expect(await createProject(options, deps)).toEqual({ installed: true });
  });
});
