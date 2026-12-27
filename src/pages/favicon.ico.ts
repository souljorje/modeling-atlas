import { ico } from '../build/favicon.ts';
export const GET = async () =>
    new Response(await ico(), { headers: { 'Content-Type': 'image/x-icon' } });
