---
type: Playbook
title: Publishing
description: How the site reaches the web, by hand or from GitHub, and how to show the Learn page.
tags: [deployment, surge, ci]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Publishing

The site is published to <https://modeling-atlas.surge.sh> on Surge. Any static host can serve the contents of `dist/`. Publish the complete directory.

## From GitHub

`.github/workflows/check.yml` runs on pushes to `main`, pull requests and manual runs. It installs from the frozen lockfile, builds and uploads `dist/` as an artifact.

On `main`, for pushes and manual runs, it then publishes with `bun run deploy`. Pull requests only build and upload. Publishing needs the `SURGE_TOKEN` secret and fails without it.

### Set up the token

1. Sign in locally with `bun x --bun surge@0.59.0 login`, using the account that manages the domain.
2. Run `bun x --bun surge@0.59.0 tokens add --domain modeling-atlas.surge.sh -m \"Modeling Atlas GitHub Actions\"`.
3. Save the printed value as the [repository Actions secret](https://github.com/souljorje/modeling-atlas/settings/secrets/actions/new) named `SURGE_TOKEN`.
4. For the first publish, select **Run workflow** on [the workflow page](https://github.com/souljorje/modeling-atlas/actions/workflows/check.yml) with `main` selected. Later pushes publish automatically.

## From your machine

Run `bun run deploy`. It builds the site and uploads `dist/`. Surge asks you to sign in the first time.

## Use another domain

Change it in:

- `site` in `astro.config.mjs`
- the `deploy` command in `package.json`
- the film's end card in `motion/assets/film.js`

Then make a token for the new domain.

## Show or hide the Learn page

The Learn page is built by `bun run dev` but left out of the published site. To publish it, set `showGuide` to `true` in `src/build/metadata.mjs`. The build then adds the page, the Reference and Learn links, its sitemap entry and its social card.

## Links and social previews

Canonical links, social image and video URLs, JSON-LD, `robots.txt` and `sitemap.xml` use the `site` address in `astro.config.mjs`. Social previews work only when the pages and their images are public.
