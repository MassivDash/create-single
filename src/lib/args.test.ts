import { describe, expect, it } from 'vitest';
import { parseCliArgs } from './args.ts';

describe('parseCliArgs', () => {
  it('defaults to the vanilla template, installing and initialising git', () => {
    expect(parseCliArgs(['my-report'])).toEqual({
      kind: 'run',
      options: { name: 'my-report', template: 'vanilla', install: true, git: true },
    });
  });

  it('accepts --template / -t and the --no-* flags', () => {
    expect(parseCliArgs(['tool', '--template', 'react', '--no-install', '--no-git'])).toEqual({
      kind: 'run',
      options: { name: 'tool', template: 'react', install: false, git: false },
    });
    expect(parseCliArgs(['-t', 'vue', 'tool'])).toMatchObject({ options: { template: 'vue' } });
  });

  it('shows help and version', () => {
    expect(parseCliArgs(['--help'])).toEqual({ kind: 'help' });
    expect(parseCliArgs(['-h'])).toEqual({ kind: 'help' });
    expect(parseCliArgs(['--version'])).toEqual({ kind: 'version' });
    expect(parseCliArgs(['-v'])).toEqual({ kind: 'version' });
  });

  it('asks for a name when none is given', () => {
    expect(parseCliArgs([])).toEqual({ kind: 'error', message: 'Missing project name.' });
  });

  it('rejects names npm and folders would choke on', () => {
    for (const bad of ['My Report', '../escape', '.hidden', 'a/b', 'x'.repeat(215)]) {
      expect(parseCliArgs([bad])).toMatchObject({ kind: 'error' });
    }
  });

  it('rejects unknown templates, listing the valid ones', () => {
    expect(parseCliArgs(['x', '-t', 'angular'])).toEqual({
      kind: 'error',
      message: 'Unknown template "angular". Choose one of: vanilla, react, svelte, vue.',
    });
  });

  it('turns unknown flags and extra names into errors instead of throwing', () => {
    expect(parseCliArgs(['x', '--nope'])).toMatchObject({ kind: 'error' });
    expect(parseCliArgs(['x', 'y'])).toEqual({
      kind: 'error',
      message: 'Expected one project name, got: x, y.',
    });
  });
});
