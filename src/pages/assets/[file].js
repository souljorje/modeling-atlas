import { assets } from '../../build/assets.mjs';
const files = Object.values(assets).flatMap((page) => Object.values(page));

export const getStaticPaths = () => files.map(({ file, source }) => ({ params: { file }, props: { source } }));
export function GET({ params, props }) {
    const type = params.file.endsWith('.css') ? 'text/css' : 'text/javascript';
    return new Response(props.source, { headers: { 'Content-Type': type + '; charset=utf-8' } });
}
