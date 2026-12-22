import { favicon } from '../build/favicon.mjs';
const icons = { 32: [32], 192: [192], 512: [512], maskable: [512, { square: true }] };
export const getStaticPaths = () => Object.keys(icons).map((name) => ({ params: { name } }));
export const GET = async ({ params }) =>
    new Response(await favicon(...icons[params.name]), { headers: { 'Content-Type': 'image/png' } });
