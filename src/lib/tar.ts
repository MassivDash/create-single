/**
 * Reads an uncompressed tar archive (ustar + pax long paths, as GitHub produces).
 * Our own ~60 lines instead of a dependency: the CLI ships with zero runtime dependencies.
 */
export interface TarEntry {
  path: string;
  type: 'file' | 'directory';
  mode: number;
  data: Uint8Array;
}

const BLOCK = 512;
const decoder = new TextDecoder();

const field = (block: Uint8Array, offset: number, length: number) =>
  decoder.decode(block.subarray(offset, offset + length)).replace(/\0.*$/s, '');

const octal = (block: Uint8Array, offset: number, length: number) =>
  Number.parseInt(field(block, offset, length).trim() || '0', 8);

function checksumOk(block: Uint8Array): boolean {
  let sum = 0;
  for (let i = 0; i < BLOCK; i++) sum += i >= 148 && i < 156 ? 0x20 : (block[i] as number);
  return sum === octal(block, 148, 8);
}

/** pax records are "<length> <key>=<value>\n"; we only need `path`. */
function paxPath(data: Uint8Array): string | undefined {
  return /(?:^|\n)\d+ path=([^\n]*)\n/.exec(decoder.decode(data))?.[1];
}

export function readTar(archive: Uint8Array): TarEntry[] {
  const entries: TarEntry[] = [];
  let nextPath: string | undefined;
  for (let offset = 0; offset + BLOCK <= archive.length; ) {
    const header = archive.subarray(offset, offset + BLOCK);
    if (header.every((byte) => byte === 0)) break;
    if (!checksumOk(header))
      throw new Error(`Corrupt archive: bad header checksum at byte ${offset}`);
    const size = octal(header, 124, 12);
    const type = field(header, 156, 1);
    if (offset + BLOCK + size > archive.length)
      throw new Error('Truncated archive: the download was cut short');
    const data = archive.slice(offset + BLOCK, offset + BLOCK + size);
    offset += BLOCK + Math.ceil(size / BLOCK) * BLOCK;

    if (type === 'x') {
      nextPath = paxPath(data);
      continue;
    }
    const prefix = field(header, 345, 155);
    const path =
      nextPath ?? (prefix ? `${prefix}/${field(header, 0, 100)}` : field(header, 0, 100));
    nextPath = undefined;
    const mode = octal(header, 100, 8);
    if (type === '0' || type === '') entries.push({ path, type: 'file', mode, data });
    else if (type === '5') entries.push({ path, type: 'directory', mode, data: new Uint8Array() });
  }
  return entries;
}
