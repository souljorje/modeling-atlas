import { render } from 'pele';
const sources = import.meta.glob('../../content/diagrams/*.mmd', {
    eager: true,
    query: '?raw',
    import: 'default',
});
export function diagram(name, label) {
    const input = sources['../../content/diagrams/' + name + '.mmd'];
    function draw({ svg, width }, variant) {
        if (!svg || !width) throw Error('Failed to render ' + name);
        return svg
            .replace('<svg ', `<svg aria-label="${label}" data-layout="${variant}" `)
            .replace('max-width:100%;', `--natural:${width}px;`);
    }
    const wide = render(input);
    const vertical = render(input.replace('flowchart LR', 'flowchart TB'));
    // A vertical tree with many siblings can be wider than the horizontal layout.
    const narrow = vertical.width < wide.width ? vertical : wide;
    return draw(wide, 'wide') + draw(narrow, 'narrow');
}
export function variants(guide) {
    const names = [
        'orchestration',
        'choreography',
        ...(guide ? ['flow', 'capacity', 'authority'] : []),
    ];
    return Object.fromEntries(names.map((k) => [k, diagram(k, k[0].toUpperCase() + k.slice(1))]));
}
