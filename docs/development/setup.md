---
type: Guide
title: Set up the project
description: What to install, how to run the site while editing and how to check a change.
tags: [setup, bun, development]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Set up the project

## What you need

- Bun, in the version that `package.json` sets in `packageManager` and `engines`. CI reads it from that file.
- For motion work only: Node.js and FFmpeg. `motion/README.md` gives the versions.

The quick start in `README.md` installs, builds and previews the site.

## Edit with the dev server

Under `bun run dev`, the Learn page, hidden on the published site, opens at `/guide.html`.

The build reads many source files with `readFileSync`, and some only once when the server starts. Examples are `content/topics.json` and the stylesheets. If an edit does not show, restart `bun run dev`.

## Open the build without a server

Run `bun run build` and open `dist/index.html`. Keep the generated files together with the `assets/` and `illustrations/` directories.

## Telemetry

To turn off Astro telemetry on your machine, run `bun astro telemetry disable` once. CI sets `ASTRO_TELEMETRY_DISABLED=1`.

## Check a change

The repository has no test suite or code linter. `bun run build` checks content and same-page links while it builds. [Architecture](./architecture.md#what-the-build-checks) lists the checks.

After changing this documentation, run `bun run docs:check`.

## Related

- [Edit content](./content-editing.md) - Find the file to change once the site runs.
