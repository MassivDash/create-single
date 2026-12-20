import { describe, expect, it } from 'vitest';
import { readTar } from './tar.ts';
import { makeTar, paxPath } from './test-helpers.ts';

const text = (data: Uint8Array) => new TextDecoder().decode(data);

describe('readTar', () => {
  it('reads files and directories with their mode', () => {
    const entries = readTar(
      makeTar([
        { path: 'single-main/', type: '5', mode: 0o755 },
        { path: 'single-main/index.html', content: '<!doctype html>' },
        { path: 'single-main/run.sh', content: 'echo', mode: 0o755 },
      ]),
    );
    expect(entries.map((e) => [e.path, e.type, e.mode])).toEqual([
      ['single-main/', 'directory', 0o755],
      ['single-main/index.html', 'file', 0o644],
      ['single-main/run.sh', 'file', 0o755],
    ]);
    expect(text(entries[1]?.data ?? new Uint8Array())).toBe('<!doctype html>');
  });

  it('applies pax long paths and skips pax global headers (GitHub adds one)', () => {
    const long = `single-main/${'deep/'.repeat(30)}file.ts`;
    const entries = readTar(
      makeTar([
        { path: 'pax_global_header', type: 'g', content: '52 comment=abc\n' },
        { path: 'PaxHeader', type: 'x', content: paxPath(long) },
        { path: 'truncated', content: 'x' },
      ]),
    );
    expect(entries.map((e) => e.path)).toEqual([long]);
  });

  it('ignores links and other special entries', () => {
    expect(readTar(makeTar([{ path: 'a/link', type: '2' }]))).toEqual([]);
  });

  it('stops at the end-of-archive marker', () => {
    expect(readTar(new Uint8Array(1024))).toEqual([]);
  });

  it('rejects a truncated archive instead of writing a shortened file', () => {
    const tar = makeTar([{ path: 'a.txt', content: 'x'.repeat(600) }]);
    expect(() => readTar(tar.slice(0, 1024))).toThrow('Truncated archive');
  });

  it('rejects a corrupt header', () => {
    const tar = makeTar([{ path: 'a.txt', content: 'x' }]);
    tar[148] = 0x37; // break the checksum
    expect(() => readTar(tar)).toThrow('Corrupt archive');
  });
});
