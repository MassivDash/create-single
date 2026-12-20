import { parseArgs } from 'node:util';
import { isTemplate, type Template, templates } from './templates.ts';

export interface Options {
  name: string;
  template: Template;
  install: boolean;
  git: boolean;
}

export type Command =
  | { kind: 'run'; options: Options }
  | { kind: 'help' }
  | { kind: 'version' }
  | { kind: 'error'; message: string };

// npm package-name rules, which also keep the folder name safe: lowercase, no slashes, no leading dot.
const validName = /^[a-z0-9][a-z0-9._-]*$/;

function nameError(name: string): string | undefined {
  if (name.length > 214) return 'Project name is too long (214 characters at most).';
  if (!validName.test(name))
    return `Invalid project name "${name}". Use lowercase letters, digits, "-", "_" or ".", e.g. my-report.`;
  return undefined;
}

export function parseCliArgs(argv: readonly string[]): Command {
  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(argv);
  } catch (error) {
    return { kind: 'error', message: error instanceof Error ? error.message : String(error) };
  }
  const { values, positionals } = parsed;
  if (values.help) return { kind: 'help' };
  if (values.version) return { kind: 'version' };
  const [name, ...extra] = positionals;
  if (name === undefined) return { kind: 'error', message: 'Missing project name.' };
  if (extra.length > 0)
    return { kind: 'error', message: `Expected one project name, got: ${positionals.join(', ')}.` };
  const invalid = nameError(name);
  if (invalid) return { kind: 'error', message: invalid };
  const template = values.template;
  if (!isTemplate(template))
    return {
      kind: 'error',
      message: `Unknown template "${template}". Choose one of: ${templates.join(', ')}.`,
    };
  return { kind: 'run', options: { name, template, install: values.install, git: values.git } };
}

function parse(argv: readonly string[]) {
  return parseArgs({
    args: [...argv],
    allowPositionals: true,
    allowNegative: true,
    strict: true,
    options: {
      template: { type: 'string', short: 't', default: 'vanilla' },
      install: { type: 'boolean', default: true },
      git: { type: 'boolean', default: true },
      help: { type: 'boolean', short: 'h', default: false },
      version: { type: 'boolean', short: 'v', default: false },
    },
  });
}
