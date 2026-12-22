import { assets } from '../../build/assets.mjs';
// Pages can share a file, so list each name once.
const files = [...new Map(Object.values(assets).flatMap(Object.values).map((asset) => [asset.file, asset])).values()];

export const getStaticPaths = () => files.map(({ file, source }) => ({ params: { file }, props: { source } }));
export function GET({ params, props }) {
    const type = params.file.endsWith('.css') ? 'text/css' : 'text/javascript';
    return new Response(props.source, { headers: { 'Content-Type': type + '; charset=utf-8' } });
}
