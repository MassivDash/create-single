#!/usr/bin/env node
// Composition root: wires the tested modules in src/lib to the real network, disk and processes. No logic here.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parseCliArgs } from './lib/args.ts';
import { type CreateDeps, createProject } from './lib/create.ts';
import { helpText, nextSteps } from './lib/messages.ts';

const { version } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { version: string };

const deps: CreateDeps = {
  exists: existsSync,
  async download(url) {
    const response = await fetch(url);
    if (!response.ok)
      throw new Error(`Download failed: ${response.status} ${response.statusText} (${url})`);
    return gunzipSync(new Uint8Array(await response.arrayBuffer()));
  },
  mkdir: (path) => mkdirSync(path, { recursive: true }),
  writeFile: (path, data, mode) => writeFileSync(path, data, { mode }),
  run: (command, args, cwd) =>
    new Promise((resolve, reject) => {
      // npm is a .cmd script on Windows, which only starts through a shell.
      const child = spawn(command, args, {
        cwd,
        stdio: 'inherit',
        shell: process.platform === 'win32',
      });
      child.on('error', reject);
      child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`exit code ${code}`))));
    }),
  log: (line) => console.log(line),
};

const command = parseCliArgs(process.argv.slice(2));
if (command.kind === 'help') console.log(helpText(version));
else if (command.kind === 'version') console.log(version);
else if (command.kind === 'error') {
  console.error(`${command.message}\n\n${helpText(version)}`);
  process.exitCode = 1;
} else {
  try {
    const { name } = command.options;
    const { installed } = await createProject(command.options, deps);
    console.log(
      `\n✔ Created ${name}. Next:\n\n  ${nextSteps({ name, install: installed }).join('\n  ')}\n`,
    );
  } catch (error) {
    console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
