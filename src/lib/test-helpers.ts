/** Builds ustar archives for tests (the format GitHub's codeload tarballs use). */
export interface FakeEntry {
  path: string;
  type?: '0' | '5' | 'x' | 'g' | '2';
  content?: string;
  mode?: number;
}

const enc = new TextEncoder();

function header(path: string, size: number, type: string, mode: number): Uint8Array {
  const h = new Uint8Array(512);
  const put = (text: string, offset: number) => h.set(enc.encode(text), offset);
  put(path.slice(0, 100), 0);
  put(`${mode.toString(8).padStart(7, '0')}\0`, 100);
  put('0000000\0', 108);
  put('0000000\0', 116);
  put(`${size.toString(8).padStart(11, '0')}\0`, 124);
  put('00000000000\0', 136);
  put('        ', 148);
  put(type, 156);
  put('ustar\0', 257);
  put('00', 263);
  const sum = h.reduce((a, b) => a + b, 0);
  put(`${sum.toString(8).padStart(6, '0')}\0 `, 148);
  return h;
}

export function makeTar(entries: readonly FakeEntry[]): Uint8Array {
  const parts: Uint8Array[] = [];
  for (const e of entries) {
    const data = enc.encode(e.content ?? '');
    parts.push(header(e.path, data.length, e.type ?? '0', e.mode ?? 0o644));
    const padded = new Uint8Array(Math.ceil(data.length / 512) * 512);
    padded.set(data);
    parts.push(padded);
  }
  parts.push(new Uint8Array(1024));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

/** A pax extended header record: "<len> path=<value>\n". */
export function paxPath(path: string): string {
  const body = ` path=${path}\n`;
  let len = body.length;
  while (`${len}${body}`.length !== len) len = `${len}${body}`.length;
  return `${len}${body}`;
}
