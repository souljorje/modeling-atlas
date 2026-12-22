import { objects, standalone } from '../../illustrations/plates.mjs';
export function getStaticPaths() {
    return Object.keys(objects).map((key) => ({ params: { key } }));
}
export function GET({ params }) {
    return new Response(standalone(params.key), { headers: { 'Content-Type': 'image/svg+xml' } });
}
