# create-single

Start a [Single](https://github.com/MassivDash/single) project: keep the source in many small files, ship **one self-contained HTML file**.

```bash
npm create single@latest my-report
```

Pick a template with `--template` (note the `--` that passes options through `npm create`):

```bash
npm create single@latest my-tool -- --template svelte
```

| Template  | For                                          |
| --------- | -------------------------------------------- |
| `vanilla` | Reports, documents, dashboards (default)     |
| `svelte`  | Interactive tools, smallest framework output |
| `vue`     | Interactive tools, teams that know Vue       |
| `react`   | Interactive tools, teams that know React     |

Options: `--no-install` (skip `npm install`), `--no-git` (skip `git init`), `--help`, `--version`.

Then:

```bash
cd my-report
npm run dev     # live preview
npm run build   # → dist/index.html, the one file you share
```

## What it does

Downloads the template's branch from github.com/MassivDash/single, unpacks it into the new folder (without the template's `skills/` folder), renames the package, runs `git init` (so the quality hooks install) and `npm install`. It never overwrites an existing folder. Zero runtime dependencies.

Requires Node 22.4 or newer (Node 24 for the generated project).

## Contributing

Read [AGENTS.md](AGENTS.md): TDD, per-file coverage ≥ 80%, no duplication, review before every commit.

## License

[MIT](LICENSE)

---

Single by [spaceout.pl](https://spaceout.pl)
