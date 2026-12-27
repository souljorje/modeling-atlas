---
type: Guide
title: Set up the project
description: What to install, how to run the site while editing and how to check a change.
tags: [setup, bun, development]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Set up the project

## What you need

- Bun, in the version that `package.json` sets in `packageManager` and `engines`. CI reads it from that file.
- For motion work only: Node.js and FFmpeg. `motion/README.md` gives the versions.

The quick start in `README.md` installs, builds and previews the site.

## Edit with the dev server

Under `bun run dev`, the Learn page, hidden on the published site, opens at `/guide.html`.

The server reads some source files only once, when it starts. Examples are the JSON files in `content/`, the stylesheets and the page scripts from `src/browser/`. If an edit does not show, restart `bun run dev`.

## Open the build without a server

Run `bun run build` and open `dist/index.html`. Keep the generated files together with the `assets/` and `illustrations/` directories.

## Telemetry

To turn off Astro telemetry on your machine, run `bun astro telemetry disable` once. CI sets `ASTRO_TELEMETRY_DISABLED=1`.

## Check a change

The repository has no test suite. Run the checks that match your change:

| Changed | Run |
| --- | --- |
| Code, styles or JSON, content JSON included | `bun run check` |
| The site or its content | `bun run build` |
| This documentation | `bun run docs:check` |

`bun run build` checks content and same-page links while it builds. [Architecture](./architecture.md#what-the-build-checks) lists those checks.

`bun run check` changes no file. CI does not run it. It runs:

1. The format check of `bun fmt`.
2. The linter, `bun lint`, with its type-aware rules.
3. The type check, `bun check --no-script --runExternalCode`. The last flag lets it read `.astro` files.

`bun fmt` and `bun lint` do not read `.astro` files yet. The type check does.

## Format code

Run `bun fmt`. `bunfig.toml` sets the style, and the files that the formatter leaves alone:

| Left alone | Why |
| --- | --- |
| `src/templates/` and HTML in `content/` | Their spacing reaches the built pages. Formatting can change a page or break the build |
| Markdown files and `docs/` | They hold authored text, not code |
| `.agents/`, `.claude/`, `.github/`, `skills-lock.json` and `motion/` | They are not site code |

## Related

- [Edit content](./content-editing.md) - Find the file to change once the site runs.
