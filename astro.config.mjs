import { defineConfig } from 'astro/config';

const site = new URL(process.env.SITE_URL || 'https://modeling-atlas-cafe.bouncyaspen1025.chatgpt.site/');
if (!/^https?:$/.test(site.protocol) || site.href !== site.origin + '/')
    throw Error('SITE_URL must be an HTTP(S) origin without a path, query or fragment.');

export default defineConfig({
    site: site.origin,
    output: 'static',
    build: { format: 'file' },
    compressHTML: false,
});
