import { dataset } from '../publication.mjs';
export function GET() {
    return new Response(JSON.stringify(dataset, null, 2));
}
