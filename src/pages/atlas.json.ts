import { dataset } from '../build/publication.ts';
export function GET() {
    return new Response(JSON.stringify(dataset, null, 2));
}
