import { favicon } from '../favicon.mjs';
export const GET = async () =>
    new Response(await favicon(180, { square: true }), { headers: { 'Content-Type': 'image/png' } });
