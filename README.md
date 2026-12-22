# Modeling Atlas

Explore the building blocks of modeling through one neighborhood café. The reference and the ten-chapter learning guide share definitions, examples, illustrations and one small executable café.

## Read it

With Bun 1.5.0, run `bun install --frozen-lockfile` and then `bun run preview`, then visit [the Atlas](http://127.0.0.1:4173/) or [the Guide](http://127.0.0.1:4173/guide.html). Astro builds both pages and four exports. Alternatively run `bun run build` and open `dist/index.html`. Keep the generated files, assets and illustrations directories together. Any static host can serve the contents of `dist`.

Use `bun run dev` for editing with Astro live reload. `bun start` serves an existing build using Bun.serve. Set `HOST` and `PORT` to override the local preview address.

## Publish to Surge

Run `bun run deploy` from the repository root with Bun 1.5.0 installed. This installs locked dependencies, builds the entire static site for https://modeling-atlas.surge.sh, checks the homepage metadata and assets, then publishes only `dist/`. Sign in to Surge when prompted on your first local publish. Keep tokens out of Git.

- Run `bun run deploy --dry-run` to check the same build without uploading.
- Use `SURGE_DOMAIN=example.surge.sh bun run deploy` to publish to another hostname.
- The existing GitHub Actions workflow also publishes pushes to main when SURGE_TOKEN is configured.

## Motion sources

`motion/` is one [HyperFrames](https://hyperframes.heygen.com) project. Run `bun run motion:preview` to open it in HyperFrames Studio. Edit [the OG loop](motion/index.html) or [the project film](motion/assets/film.js), then render with `bun run motion:og` or `bun run motion:film`. See [the motion notes](motion/README.md) for exports and music. Rendering is independent of deployment. Only approved exports in public/social ship with the site.

Switch **Café / Model** on the cover. Under **Structure**, choose a latte. **Behavior** lets you make it. Inspect the quantities in **Time**, disconnect the sensor in **Knowledge**, and see how many more drinks you can make in **Simulation, planning and optimization**. The model on the cover reflects the current order. Each page load starts a fresh shift. Only the Guide’s progress and theme use local storage.

## Folders

| Folder | Holds |
| --- | --- |
| content | What the site says: topics, chapters, notes and diagrams |
| src | How the site works. pages has one file per URL, build assembles them, and browser holds the scripts that visitors run |
| motion | The HyperFrames project for the preview GIF and films |
| public | Files copied to the site unchanged |
| scripts | Deployment and the local server |

## Edit once

| Change | Source |
| --- | --- |
| Title, question and introduction | [Topic Markdown](content/topics) |
| Definition or example | [Topics](content/topics.json) |
| Select the Guide’s short list | The topic’s focus array of term IDs |
| Change reference order | [Reading path](content/path.json) |
| Classify a topic under several dimensions | [Axes](content/axes.json) |
| Add a comparison | [Comparisons](content/comparisons.json) uses title, explanation and term IDs |
| Technology mapping | [Appendix](content/technologies.json) |
| Chapter prose and topic placement | [Chapters](content/chapters), [Guide shell](src/templates/guide.html) |
| Chapter quizzes and saved progress | [Guide behavior](src/browser/guide.js) |
| Illustrations and supporting notes | [Illustrations](content/plates.json), [Notes](content/notes) |
| Recipe, rules or action | [Café model](src/cafe/cafe.mjs) |
| Another view of a café shift | [Lab](src/browser/lab.js) and the labs mapping in [publisher](src/build/publication.mjs) |
| Isometric cover and chapter illustrations | [Scene](src/illustrations/scene.mjs), [Illustration components](src/illustrations/plates.mjs) |
| Simple and formal explanations | [Depth](content/depth.json) |
| Labeled concept edges | [Relations](content/relations.json) |
| Goals and prerequisites | [Routes](content/routes.json) |

Keep IDs stable. A term can appear in different contexts with different senses, so links use scoped IDs instead of matching words. Use lowercase letters, numbers and hyphens. Add a term with id, name, meaning and example. The build supplies its searchable row, panel and permalink. To add a whole topic, add the topic record, classify it, put it in the path, create its art and notes and include a topic slot in one Guide chapter. Keep technology last.

The HTML fragments are trusted editorial source. The static renderer escapes text fields. It resolves named slots at build time. Reading order and taxonomy are independent. Future projections can consume the JSON and import the pure café functions without parsing rendered pages. Keep additional depth levels and relationship types keyed by the same IDs.

## Automatic deployment

Pushes to `main` and manual runs on `main` publish the completed build to [Modeling Atlas](https://modeling-atlas.surge.sh/). Pull requests only build and upload the artifact. If the token is absent the workflow reports a skipped deployment.

1. Sign in locally with `bun x --bun surge@0.59.0 login` using the account that manages this domain.
2. Run `bun x --bun surge@0.59.0 tokens add --domain modeling-atlas.surge.sh -m "Modeling Atlas GitHub Actions"`.
3. Save the printed value as the [repository Actions secret](https://github.com/souljorje/modeling-atlas/settings/secrets/actions/new) named `SURGE_TOKEN`.
4. For the first publish, select **Run workflow** on [the workflow page](https://github.com/souljorje/modeling-atlas/actions/workflows/check.yml) with `main` selected. Later pushes deploy automatically.

## Publication

Run `bun run build` to generate the site. CI installs from the frozen lockfile, builds and uploads `dist/`. The build retains content and link checks.

Set `SITE_URL` to the deployment origin before building for another host. Canonical links, social image URLs, JSON-LD, robots.txt and sitemap.xml use this origin. The default for local builds is the existing ChatGPT Site. GitHub Actions derives the origin from `SURGE_DOMAIN` in the workflow. Social previews require public access to the pages and their PNGs.

Edit page descriptions and social card text in `src/build/metadata.mjs`. The shared head lives in `src/layouts/Head.astro`. Astro generates the PNGs from the café artwork at build time. It also renders favicon.ico, the PNG icons and site.webmanifest from `public/favicon.svg`.

- The shared shift is a deterministic teaching simulation. History can branch after stepping back. Reset clears only this shift. The stock-transfer, approval and other focused experiments use independent scenarios.

## Visual assets

The cover is generated SVG. Diagrams, icons, controls and content are included in each HTML file. Repeated icons and illustrations are defined once per page and reused through `src/build/sprite.mjs`. Each page loads one stylesheet and one deferred script from `assets/`, named by content hash in `src/build/assets.mjs`. Google Fonts supplies Instrument Sans and IBM Plex Mono. Their font-face rules live in `src/styles/fonts.css`. [Iconoir](https://iconoir.com/) icons are included under the [MIT license](src/illustrations/ICONOIR-LICENSE).

Use Iconoir for interface actions. To illustrate a chapter, select three objects and short labels in plates.json. Use the shared viewBox, outline and grayscale tokens in plates.mjs. Keep the ground transparent. Use silhouettes and shading. Keep words and values in captions so they can change with the café. Inspect new drawings in both themes at the 390px mobile width. The [gallery](src/pages/illustrations.astro) and its standalone SVG downloads use the same [drawing library](src/illustrations) as both editions.

Edit diagrams in [content/diagrams](content/diagrams) using Mermaid flowchart LR syntax. [Pele](https://github.com/obsidianmd/pele) renders both LR and TB layouts during the Astro build. The layout with the smaller width is selected below 721px and the zoom dialog copies the visible variant. Keep precise diagrams separate when the shape of a relationship matters. The opening scene and illustrations need no external assets.

## Content and projections

Each topic Markdown file starts with a title on an H1 line, a question on an H2 line and an introduction. The first two lines supply plain text fields. The body supports Markdown. Add matching entries in depth.json and plates.json. The Astro layout loads the two editions from the same renderer. Only trusted editorial content is compiled.

Simple mode brings examples forward, Standard shows the glossary and Formal adds topic-level precision. Routes are produced by traversing prerequisites for each selected goal. The concept panel reads curated directed relationships and falls back to topic membership. These are editorial links, not automatic logical entailments.

Astro also emits atlas.md, concepts.csv, atlas.json and graph.json. Publish the complete dist directory. The graph represents topics, concept membership and named relationships. Changes to the what-if selector are evaluated against a copy of the current state and never committed to the timeline.
