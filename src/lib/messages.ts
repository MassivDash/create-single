import { templates } from './templates.ts';

export const helpText = (version: string): string => `create-single ${version}
Create a Single project: keep the source in many small files, ship one HTML file.

Usage:
  npm create single@latest <name> [-- options]

Options:
  -t, --template <name>  ${templates.join(', ')} (default: vanilla)
      --no-install       skip npm install
      --no-git           skip git init
  -h, --help             show this help
  -v, --version          show the version

More: https://github.com/MassivDash/single`;

export function nextSteps({ name, install }: { name: string; install: boolean }): string[] {
  return [
    `cd ${name}`,
    ...(install ? [] : ['npm install']),
    'npm run dev',
    'npm run build   # → dist/index.html',
  ];
}
