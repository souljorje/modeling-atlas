import { render } from 'pele';
const sources = import.meta.glob('../content/diagrams/*.mmd', {
    eager: true,
    query: '?raw',
    import: 'default',
});
export function diagram(name, label) {
    const input = sources['../content/diagrams/' + name + '.mmd'];
    function draw(source, variant) {
        const { svg, width } = render(source);
        if (!svg || !width) throw Error('Failed to render ' + name);
        return svg
            .replace('<svg ', `<svg aria-label="${label}" data-layout="${variant}" `)
            .replace('max-width:100%;', `--natural:${width}px;`);
    }
    return draw(input, 'wide') + draw(input.replace('flowchart LR', 'flowchart TB'), 'narrow');
}
export function variants(guide) {
    const names = [
        'orchestration',
        'choreography',
        ...(guide ? ['flow', 'capacity', 'authority'] : []),
    ];
    return Object.fromEntries(names.map((k) => [k, diagram(k, k[0].toUpperCase() + k.slice(1))]));
}
