# Modeling Atlas

Explore the building blocks of modeling through one neighborhood café. The reference and the ten-chapter learning guide share definitions, examples, illustrations and one small executable café.

## Read it

Run `npm run preview` with Node 22+ and Python 3, then visit [the Atlas](http://127.0.0.1:4173/) or [the Guide](http://127.0.0.1:4173/guide.html). No package installation is needed for the build. Alternatively run `npm run build` and open `dist/index.html`. Keep both generated HTML files together. Any static host can serve the contents of `dist`.

Switch **Café / Model** on the cover. Under **Structure**, choose a latte. **Behavior** lets you make it. Inspect the quantities in **Time**, disconnect the sensor in **Knowledge**, and see how many more drinks you can make in **Simulation, planning and optimization**. The model on the cover reflects the current order. Each page load starts a fresh shift. Only the Guide’s progress and theme use local storage.

## Edit once

| Change | Source |
| --- | --- |
| Definition, example or introductory question | [Topics](content/topics.json) |
| Select the Guide’s short list | The topic’s focus array of term IDs |
| Change reference order | [Reading path](content/path.json) |
| Classify a topic under several dimensions | [Axes](content/axes.json) |
| Add a comparison | [Comparisons](content/comparisons.json) uses title, explanation and term IDs |
| Technology mapping | [Appendix](content/technologies.json) |
| Chapter prose and topic placement | [Chapters](content/chapters), [Guide shell](ui/guide.html) |
| Chapter quizzes and saved progress | [Guide behavior](ui/guide.js) |
| Illustrations and supporting notes | [Artwork](content/art), [Notes](content/notes) |
| Recipe, rules or action | [Café model](model/cafe.mjs) |
| Another view of a café shift | [Lab](ui/lab.js) and the labs mapping in [build](build.mjs) |
| Isometric drawing and optional 3D | [Scene](ui/scene.mjs), [Viewer](ui/viewer.js) |

Keep IDs stable. A term can appear in different contexts with different senses, so links use scoped IDs instead of matching words. Use lowercase letters, numbers and hyphens. Add a term with id, name, meaning and example. The build supplies its searchable row, panel and permalink. To add a whole topic, add the topic record, classify it, put it in the path, create its art and notes and include a topic slot in one Guide chapter. Keep technology last.

The HTML fragments are trusted editorial source. The static renderer escapes text fields. It resolves named slots at build time. Reading order and taxonomy are independent. Future projections can consume the JSON and import the pure café functions without parsing rendered pages. Keep additional depth levels and relationship types keyed by the same IDs.

## Checks

- `npm test` runs state transition tests and builds both editions. The build checks coverage, references, focus terms, duplicate IDs, missing anchors and technology placement.
- For browser smoke tests install Python Playwright, run `python -m playwright install chromium`, then `python tests/browser.py`. Set CHROMIUM to use a local executable. Tests block the network and exercise both pages on desktop and mobile.
- The shared shift is a deterministic teaching simulation. History can branch after stepping back. Reset clears only this shift. The stock-transfer, approval and other focused experiments use independent scenarios.

## Visual assets

The cover is generated SVG. Diagrams, icons, controls and content are included in each HTML file. Google Fonts supplies Instrument Sans and IBM Plex Mono. [Iconoir](https://iconoir.com/) icons are included under the [MIT license](ui/ICONOIR-LICENSE). The optional viewer requests Three.js 0.180.0 and [3DAssets.dev café models](https://3dassets.dev/packs/bakery-and-cafe) on demand. Network access and WebGL are needed only for that viewer and network access for the web fonts.
