import { favicon } from '../build/favicon.ts';
export const GET = async () =>
    new Response(await favicon(180, { square: true }), {
        headers: { 'Content-Type': 'image/png' },
    });
