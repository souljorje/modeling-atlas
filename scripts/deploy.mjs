import { $ } from 'bun';

const args = Bun.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--dry-run')) {
    throw Error('Usage: bun run deploy [--dry-run]');
}
const domain = process.env.SURGE_DOMAIN || 'modeling-atlas.surge.sh';
if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain)) {
    throw Error('SURGE_DOMAIN must be a hostname, such as modeling-atlas.surge.sh');
}
const origin = 'https://' + domain;
await $`bun install --frozen-lockfile`;
await $`SITE_URL=${origin} bun run build`;
const html = await Bun.file('dist/index.html').text();
if (!html.includes(`rel="canonical" href="${origin}/"`)) throw Error('Unexpected canonical URL');
for (const name of ['atlas-hevc.mp4', 'atlas.mp4', 'atlas.gif', 'atlas.png']) {
    if (!html.includes(`${origin}/social/${name}`) || !Bun.file('dist/social/' + name).size) {
        throw Error('Missing preview asset or metadata for ' + name);
    }
}
const local = [...html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)].map((match) => match[1]);
if (!local.some((path) => path.endsWith('.css')) || !local.some((path) => path.endsWith('.js')))
    throw Error('Missing stylesheet or script reference');
for (const path of local) if (!Bun.file('dist/' + path).size) throw Error('Missing asset ' + path);
if (args.includes('--dry-run')) {
    console.log('Validated dist/ for ' + origin + ' without publishing.');
} else {
    await $`bun x --bun surge@0.59.0 ./dist ${domain}`;
}
