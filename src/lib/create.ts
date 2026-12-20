import type { Options } from './args.ts';
import { prepareProject } from './project.ts';
import { readTar } from './tar.ts';
import { tarballUrl } from './templates.ts';

/** Everything that touches the network, disk or processes, injected so this flow stays testable. */
export interface CreateDeps {
  exists(path: string): boolean;
  /** Fetches the URL and returns the decompressed tar archive. */
  download(url: string): Promise<Uint8Array>;
  mkdir(path: string): void;
  writeFile(path: string, data: Uint8Array, mode: number): void;
  run(command: string, args: readonly string[], cwd: string): Promise<void>;
  log(line: string): void;
}

const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));

async function attempt(
  deps: CreateDeps,
  step: () => Promise<void>,
  warning: (why: string) => string,
) {
  try {
    await step();
    return true;
  } catch (error) {
    deps.log(warning(reason(error)));
    return false;
  }
}

export async function createProject(
  options: Options,
  deps: CreateDeps,
): Promise<{ installed: boolean }> {
  const { name, template } = options;
  if (deps.exists(name)) throw new Error(`Folder "${name}" already exists.`);

  deps.log(`Downloading the ${template} template…`);
  const files = prepareProject(readTar(await deps.download(tarballUrl(template))), name);
  deps.mkdir(name);
  for (const file of files) {
    const path = `${name}/${file.path}`;
    if (file.type === 'directory') deps.mkdir(path);
    else deps.writeFile(path, file.data, file.mode);
  }

  // git first: npm install's `prepare` script installs the git hooks, which needs a repository.
  if (options.git)
    await attempt(
      deps,
      () => deps.run('git', ['init', '-q', '-b', 'main'], name),
      (why) => `⚠ git init failed (${why}). Run it yourself later.`,
    );
  if (!options.install) return { installed: false };
  deps.log('Installing dependencies…');
  const installed = await attempt(
    deps,
    () => deps.run('npm', ['install'], name),
    (why) => `⚠ npm install failed (${why}). Run it yourself in ${name}.`,
  );
  return { installed };
}
