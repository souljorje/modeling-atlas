import { defineConfig } from 'astro/config';

export default defineConfig({
    site: 'https://modeling-atlas.surge.sh',
    build: { format: 'file' },
    compressHTML: false,
});
