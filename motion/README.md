# Modeling Atlas / Motion

One HyperFrames project with three compositions. Run the commands from the repository root. You need Node.js 22 or newer and FFmpeg with libx264 and libx265. The HyperFrames version is pinned in package.json.

| Composition | Source | Size |
| --- | --- | --- |
| Open Graph loop | index.html | 1200 × 630, 60 fps, 5 s |
| Film, portrait | compositions/film-portrait.html | 1080 × 1350, 30 fps, 34.7 s |
| Film, wide | compositions/film-wide.html | 1920 × 1080, 30 fps, 34.7 s |

Both films draw from assets/film.js. The scripts draw on a canvas each time HyperFrames seeks to a frame, so no animation library is involved.

    bun run motion:preview    # open HyperFrames Studio
    bun run motion:og         # atlas.mp4, atlas.gif, atlas-hevc.mp4
    bun run motion:film       # film-portrait.mp4, film-wide.mp4

Exports land in motion/out, which Git ignores.

## Open Graph loop

Keep four words for this timing. The words array sets the order. Change cloud and morph for particle sampling and size, ambient for the background, and draw for timing.

To publish, copy the three files to public/social and update their version strings in src/layouts/Head.astro with the first eight digits of each SHA-256 hash.

The GIF runs at 30 fps, the HyperFrames maximum. gifsicle then maps it to the three colors in assets/palette.txt, which brings it to about 420 KB. The dots use #808080 because it stays the same when the screen inverts.

Three choices in index.html keep the file small: dots move on every fourth frame, dot sizes change in half-pixel steps, and particles snap to a 2 px grid.

## Film

The shoot function sets scenes, hits sets the beat grid at 30 fps, and wide switches layouts. Check the end card URL before publishing.

The films render silently by default. For music, download Sweet September by Arulo from https://mixkit.co/free-stock-music/lo-fi-beats/ and save it as motion/assets/282.mp3. Then uncomment the audio tag in both film compositions. Its attributes set the trim, gain and fades. Check https://mixkit.co/license/ for use terms. The track is excluded from Git. A different recording may require retiming.
