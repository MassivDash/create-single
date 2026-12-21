# create-single

Start a [Single](https://github.com/MassivDash/single) project: keep the source in many small files, ship **one self-contained HTML file**. Made for reports, documents and tools that people ask AI agents (Claude Code, Antigravity, Codex) to build and share as a single file.

Website: [single.spaceout.pl](https://single.spaceout.pl)

```bash
npm create single@latest my-report
```

Pick a template with `--template` (note the `--` that passes options through `npm create`):

```bash
npm create single@latest my-tool -- --template svelte
```

| Template  | For                                          | Demo page, gzipped |
| --------- | -------------------------------------------- | ------------------ |
| `vanilla` | Reports, documents, dashboards (default)     | 7 kB               |
| `svelte`  | Interactive tools, smallest framework output | 24 kB              |
| `vue`     | Interactive tools, teams that know Vue       | 32 kB              |
| `react`   | Interactive tools, teams that know React     | 73 kB              |

Every template bundles everything into the one file: no CDN, no external requests.

Options: `--no-install` (skip `npm install`), `--no-git` (skip `git init`), `--help`, `--version`.

Then:

```bash
cd my-report
npm run dev     # live preview
npm run build   # → dist/index.html, the one file you share
```

## What it does

Downloads the template's branch from github.com/MassivDash/single, unpacks it into the new folder (without the template's `skills/` folder), renames the package, runs `git init` (so the quality hooks install) and `npm install`. It never overwrites an existing folder. Zero runtime dependencies.

## Requirements

Node 24 (the CLI itself runs on Node 22.4+) and `git`.

No Node, or an old one, and no admin rights? Get a private copy of Node 24 for your user only: a checksum-verified download from nodejs.org into `~/.single/node`, nothing system-wide.

```bash
curl -fsSL https://raw.githubusercontent.com/MassivDash/single/main/skills/single/scripts/get-node.sh | sh
```

```powershell
$f = Join-Path $env:TEMP 'get-node.ps1'; Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/MassivDash/single/main/skills/single/scripts/get-node.ps1 -OutFile $f; powershell -NoProfile -ExecutionPolicy Bypass -File $f
```

The last line it prints is `NODE_BIN=<folder>`: put that folder first on your `PATH`. Behind a company proxy, set `HTTPS_PROXY` first.

## Working with an AI agent

Install the `single` skill and just ask, e.g. _"Make me a one-page HTML report on Q3 delivery for the leadership team."_ The agent creates the project with this CLI, sets up Node 24 if needed and follows the template's rules (TDD, coverage, review before every commit).

```bash
curl -fsSL https://raw.githubusercontent.com/MassivDash/single/main/skills/install.sh | bash
```

```powershell
$f = Join-Path $env:TEMP 'install.ps1'; Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/MassivDash/single/main/skills/install.ps1 -OutFile $f; powershell -NoProfile -ExecutionPolicy Bypass -File $f
```

It installs the skill for Claude Code, Antigravity and Codex. More in the [skill's README](https://github.com/MassivDash/single/tree/main/skills).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The rules are in [AGENTS.md](AGENTS.md): TDD, per-file coverage ≥ 80%, no duplication, review before every commit. CI runs every check and creates real projects from each template on Linux, macOS and Windows.

## License

[MIT](LICENSE)

---

Single by [spaceout.pl](https://spaceout.pl)
