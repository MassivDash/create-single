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
 * Template-repo files a new project must not inherit: the agent skill (installed separately), and the
 * template's own CI, PR template and contributor guide (they describe contributing to Single).
 */
const TEMPLATE_ONLY_DIRS = ['skills', '.github'];
const TEMPLATE_ONLY_FILES = ['CONTRIBUTING.md'];
const isTemplateOnly = (path: string) =>
  TEMPLATE_ONLY_FILES.includes(path) ||
  TEMPLATE_ONLY_DIRS.some((dir) => path === dir || path.startsWith(`${dir}/`));

/**
 * Turns the template archive into the new project's files: paths relative to the project folder,
 * without the files that only make sense in the template repo itself, package renamed.
 */
export function prepareProject(entries: readonly TarEntry[], name: string): TarEntry[] {
  return entries
    .map((entry) => ({ ...entry, path: relativePath(entry.path) }))
    .filter(({ path }) => path !== '' && !isTemplateOnly(path))
    .map((entry) =>
      entry.path === 'package.json' ? { ...entry, data: renamePackage(entry.data, name) } : entry,
    );
}
