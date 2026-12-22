# Modeling Atlas / Motion studio

Run commands in this folder. Preview all three compositions silently with play, pause and scrubbing.

    python3 -m http.server 8080 --bind 127.0.0.1

Open http://127.0.0.1:8080/preview.html and use the menu. Refresh after edits.

## Open Graph loop

Edit og/index.html directly. Keep four words for this timing. The words array sets the order. Change cloud and morph for particle sampling and size, ambient for the background, and draw for timing. Frames 198–269 carry the upward inversion. The return to products begins at 276. Keep the duration at five seconds unless you also adapt the fixed 250-frame GIF encoder in encode.cpp.

    bash render.sh og

Look in out/ for atlas.mp4 (H.264), atlas-hevc.mp4 (HEVC), and atlas.gif. Both videos use 1200 × 630 at 60 fps. The GIF uses 800 × 420 at 50 fps with identical frames combined. encode.sh controls compression. To publish manually, replace the three files in public/social and update the version strings in src/layouts/Head.astro with the first eight digits of each SHA-256 hash. No automatic publication.

## AI and the semantic layer

Edit motion.js. The shoot function sets scenes, hits sets the beat grid at 30 fps, and wide switches layouts. Check the end card URL before publishing. Rebuild the HTML after editing, then refresh the preview.

    python3 create-film.py
    bash render.sh film

Both generated index.html files are overwritten. Outputs in out/ are ontology (1080 × 1350) and wide (1920 × 1080). Silent versions always render. For music, download Sweet September by Arulo from https://mixkit.co/free-stock-music/lo-fi-beats/ and save the original as 282.mp3 next to render.sh before rendering. Check https://mixkit.co/license/ for use terms. The track is excluded. The script trims from 31.556 s and applies gain and fades. A different recording may require retiming.

## Setup

Use Bash, Python 3, Node.js 24 with npx, a C++17 compiler and FFmpeg with libx264 and libx265. On macOS install Xcode Command Line Tools for c++ and use Homebrew for missing tools. HyperFrames 0.10.57 is fetched by npx on first render. If necessary set HYPERFRAMES_BROWSER_PATH to your Chrome executable. Local font files, font licenses and GSAP 3.15.1 are included. Different browser or codec versions may alter output bytes. The reference checksums are for unmodified OG exports.
