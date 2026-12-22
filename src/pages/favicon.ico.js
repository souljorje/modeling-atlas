import { ico } from '../build/favicon.mjs';
export const GET = async () => new Response(await ico(), { headers: { 'Content-Type': 'image/x-icon' } });
