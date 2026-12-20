import type { TarEntry } from './tar.ts';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** Removes the archive's top folder ("single-main/") and refuses anything that could escape the project. */
function relativePath(path: string): string {
  const rest = path.slice(path.indexOf('/') + 1);
  const parts = rest.split('/');
  if (rest.startsWith('/') || parts.includes('..') || rest.includes('\\') || rest.includes(':'))
    throw new Error(`Unsafe path in archive: ${path}`);
  return rest.replace(/\/$/, '');
}

function renamePackage(data: Uint8Array, name: string): Uint8Array {
  const pkg = JSON.parse(decoder.decode(data)) as Record<string, unknown>;
  return encoder.encode(`${JSON.stringify({ ...pkg, name, version: '0.0.0' }, null, 2)}\n`);
}

/**
 * Turns the template archive into the new project's files: paths relative to the project folder,
 * without the template-only skills/ folder (the agent skill installs separately), package renamed.
 */
export function prepareProject(entries: readonly TarEntry[], name: string): TarEntry[] {
  return entries
    .map((entry) => ({ ...entry, path: relativePath(entry.path) }))
    .filter(({ path }) => path !== '' && path !== 'skills' && !path.startsWith('skills/'))
    .map((entry) =>
      entry.path === 'package.json' ? { ...entry, data: renamePackage(entry.data, name) } : entry,
    );
}
