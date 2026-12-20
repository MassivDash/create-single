# Agent rules

These rules are for any agent (or human) working in this repo. Follow them for every change, however small. Where a rule is enforced by tooling, the hook will stop you. Where it is not, the rule still applies.

## What this project is

**create-single**: the CLI behind `npm create single@latest <name>`. It downloads a branch of the [Single template](https://github.com/MassivDash/single) (`vanilla` = `main`, `react`, `svelte`, `vue`) as a GitHub tarball, unpacks it into a new folder without the template-only `skills/` folder, renames the package, runs `git init` and `npm install`. It has **zero runtime dependencies** (its own small tar reader), so `npm create` is fast and there's nothing to audit.

Stack: TypeScript 7 (strict, compiled to `dist/` with `tsc`), Vitest, Biome, jscpd. Node 24 for development (`.nvmrc`); the published CLI supports Node ≥ 22.4 (`parseArgs` with `allowNegative`).

| Command              | Use                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------- |
| `npm run test:watch` | TDD loop                                                                            |
| `npm run check`      | typecheck + lint + duplication + tests with coverage (**pre-commit**)               |
| `npm run verify`     | `check` + build + smoke-run `dist/cli.js --help` (**pre-push**, **prepublishOnly**) |
| `npm run format`     | auto-fix formatting and import order                                                |

## Workflow (every change, in this order)

1. **Understand.** Read the code you will touch and its tests. State in one sentence what will be true when you are done.
2. **Red.** Write a failing test for the next small behaviour. Run it and see it fail for the right reason.
3. **Green.** Write the least code that makes it pass.
4. **Refactor.** Remove duplication, improve names, keep the tests green.
5. Repeat 2–4 until the behaviour is complete.
6. **`npm run check`** passes.
7. **Pre-commit review** (rule 6 below), fix the findings, repeat until clean.
8. Commit. Small commits, one concern each, with a message that says _why_.

## Rule 1: Test-driven development

- No production code without a failing test that requires it. Bug fix = first a test that reproduces the bug.
- Test behaviour through the public API. Tests live next to the code: `foo.ts` → `foo.test.ts`.
- Archives in tests are built with `makeTar()` from `src/lib/test-helpers.ts`, never downloaded.

## Rule 2: Separation of concerns

| Layer            | Where          | May use                         | Must not                                                                             |
| ---------------- | -------------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| Pure logic       | `src/lib/*.ts` | other pure modules, `node:util` | touch the network, disk, processes or `console` (take them as injected `CreateDeps`) |
| Composition root | `src/cli.ts`   | everything                      | contain logic. Wiring only, which is why it is excluded from coverage                |

## Rule 3: You aren't gonna need it (YAGNI)

- No runtime dependency. No prompts, flags or options that no one asked for. No abstraction before the third real use.
- A new template is a branch in the Single repo plus one entry in `src/lib/templates.ts`.

## Rule 4: Coverage ≥ 80%

- Enforced per file by Vitest thresholds (`vitest.config.ts`). **Never** lower a threshold or add an exclusion to pass; write the missing test. `src/cli.ts` is excluded because it holds no logic: keep it that way.

## Rule 5: No duplication

- Enforced by jscpd (`.jscpd.json`, 40 tokens). Fix a clone by extracting a well-named function, never by tweaking code until the detector stops noticing.

## Rule 6: Pre-commit review by a hard-to-please senior engineering manager

Before **every** commit, after `npm run check` passes:

1. Look at the full change: run `git status`, `git diff` and `git diff --staged`, and read every untracked file you added.
2. **Switch roles.** You are now a senior engineering manager who did not write this code, is not happy with it, and has to maintain it for five years. Review the diff against the checklist below. Be specific (file:line), and be honest: real problems only, no invented ones to fill a quota.
3. Write the review out with every finding labelled **blocking**, **major** or **minor**, each with the concrete fix.
4. **Switch back** and fix every blocking and major finding (minor ones too, unless the fix is clearly not worth it; then say why). New behaviour starts with a test (rule 1).
5. Run `npm run check` again, then repeat from step 1 on the new diff. Stop when a full review finds no blocking or major issues.
6. Commit, and put a short summary of what the review changed in the commit body.

Review checklist:

- **Correctness:** edge cases (empty, zero, max, unicode, rapid clicks), error paths, off-by-one, async ordering.
- **Tests:** was the test written first and would it have failed before? Does it assert behaviour or implementation? Is any case missing?
- **Separation of concerns:** logic in the UI? I/O in a pure module? Wrong layer (rule 2 table)?
- **YAGNI:** anything unused, speculative or over-abstracted? Could this be smaller?
- **Duplication:** copy-paste, near-duplicates the detector missed, repeated class strings?
- **Naming and readability:** would a new team member understand it without asking? Do comments explain _why_, not _what_?
- **Types:** any `any`, `as` cast, `!` or `@ts-…` that hides a real problem?
- **Cross-platform:** paths, spawning `npm`/`git` on Windows, Node versions in `engines`.
- **Security:** paths from the archive (no writing outside the project folder), shell injection in spawned commands, anything downloaded from somewhere other than the Single repo.
- **Zero runtime dependencies:** the published package has none. Keep it that way.

Claude Code users can run this step with `/pre-commit-review`.

## Releasing

1. Bump `version` in `package.json` (semver) and commit.
2. The maintainer runs `npm publish` themselves (it runs `verify` first via `prepublishOnly`). Agents never handle npm tokens or one-time codes.

## Never

- Bypass hooks (`--no-verify`) or weaken a gate (thresholds, lint rules, jscpd settings).
- Add a runtime dependency, or download anything except the Single repository's tarballs.
- Commit generated output (`dist/`, `coverage/`).
