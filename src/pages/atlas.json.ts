import { dataset } from '../build/resolve.ts';
export function GET() {
    return new Response(JSON.stringify(dataset, null, 2));
}
