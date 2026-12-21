# Contributing to create-single

Thanks for helping. This is the CLI behind `npm create single@latest`; the templates themselves live in [MassivDash/single](https://github.com/MassivDash/single).

## Setup

```bash
nvm use        # Node 24 (.nvmrc); the published CLI itself runs on Node 22.4+
npm ci         # also installs the git hooks
npm run test:watch
```

## How changes are made

[AGENTS.md](AGENTS.md) holds the rules, for people and AI agents alike. In short:

- **Test first.** Every change starts with a failing test; a bug fix starts with a test that reproduces it.
- **Logic in `src/lib/`, wiring in `src/cli.ts`.** Network, disk and processes are injected, so everything is testable.
- **Zero runtime dependencies.** The CLI must stay fast to `npm create`.
- **Coverage ≥ 80% in every file, no duplication.** The git hooks run `npm run check` on commit and `npm run verify` on push.
- **Review your own diff** before each commit, as the hard-to-please reviewer in rule 6.

## Pull requests

1. Fork, then branch from `main`.
2. Keep a PR to one concern, with commits that say _why_.
3. Fill in the PR template. CI must pass: it runs `npm run verify`, then creates real projects from every template on Linux, macOS and Windows and verifies them.

## Reporting a bug

Open an issue with the command you ran, your OS, `node -v`, and the full output.

## Releases

Maintainers bump `version` in `package.json` and run `npm publish` (which runs `verify` first).

## License

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
