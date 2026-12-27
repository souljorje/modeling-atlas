import type { APIContext } from 'astro';
import { objects, standalone } from '../../illustrations/plates.ts';
export function getStaticPaths() {
    return Object.keys(objects).map((key) => ({ params: { key } }));
}
export function GET({ params }: APIContext<Record<string, never>, { key: string }>) {
    return new Response(standalone(params.key), { headers: { 'Content-Type': 'image/svg+xml' } });
}
