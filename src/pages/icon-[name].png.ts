import type { APIContext } from 'astro';
import { favicon } from '../build/favicon.ts';
const icons: Record<string, Parameters<typeof favicon>> = {
    32: [32],
    192: [192],
    512: [512],
    maskable: [512, { square: true }],
};
export const getStaticPaths = () => Object.keys(icons).map((name) => ({ params: { name } }));
export const GET = async ({ params }: APIContext<Record<string, never>, { name: string }>) =>
    new Response(await favicon(...icons[params.name]), {
        headers: { 'Content-Type': 'image/png' },
    });
