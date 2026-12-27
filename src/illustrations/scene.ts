// Isometric coordinates keep the floor, furniture and walls on a common grid.
import { recipes } from '../cafe/cafe.ts';

type Point = [x: number, y: number, z?: number];

export function scene() {
    let svg = `<svg class="plant" viewBox="0 0 540 395" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<defs>
<pattern id="tiles" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 0L44 22M44 0L0 22" stroke-width=".6" opacity=".3"/></pattern>
<radialGradient id="fade"><stop offset=".48" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
<mask id="gridmask"><rect width="540" height="395" fill="url(#fade)" stroke="none"/></mask>
<filter id="shadow" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<rect class="scene-grid" width="540" height="395" mask="url(#gridmask)" fill="url(#tiles)" stroke="none"/>
<path d="M49 150h8m-4 -4v8M387 120h8m-4 -4v8M479 288h8m-4 -4v8M112 318h8m-4 -4v8M342 25h8m-4 -4v8"/>
<g class="physical" stroke="var(--scene-48)" stroke-width=".95">
<path d="M62 249L270 145 478 249 270 353Z" filter="url(#shadow)" fill="currentColor" opacity=".32"/>`;
    const p = (x: number, y: number, z = 0): [number, number] => [
        270 + x - y,
        127 + (x + y) / 2 - z,
    ];
    const fill = (n: number) => (n ? `var(--scene-${n})` : 'none');
    function face(points: Point[], n: number) {
        svg += `<polygon points="${points.map((a) => p(...a)).join(' ')}" fill="${fill(n)}"/>`;
    }
    function box(
        x: number,
        y: number,
        z: number,
        w: number,
        d: number,
        h: number,
        top = 255,
        left = 224,
        right = 176,
    ) {
        const a = x + w,
            b = y + d,
            c = z + h;
        face(
            [
                [x, b, z],
                [a, b, z],
                [a, b, c],
                [x, b, c],
            ],
            left,
        );
        face(
            [
                [a, y, z],
                [a, b, z],
                [a, b, c],
                [a, y, c],
            ],
            right,
        );
        face(
            [
                [x, y, c],
                [a, y, c],
                [a, b, c],
                [x, b, c],
            ],
            top,
        );
    }
    function oval(x: number, y: number, z: number, r: number, n: number) {
        const [cx, cy] = p(x, y, z);
        svg += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r / 2}" fill="${fill(n)}"/>`;
    }
    function pole(x: number, y: number, z: number, h: number, r = 1.7, n = 80) {
        const [a, b] = p(x, y, z);
        svg += `<path d="M${a - r} ${b}q${r} ${r} ${2 * r} 0v-${h}h-${2 * r}Z" fill="${fill(n)}"/>`;
        oval(x, y, z + h, r, 255);
    }
    function tree(x: number, y: number, h: number) {
        oval(x, y, 1, 11, 192);
        pole(x, y, 1, 18);
        const [a, b] = p(x, y, 11);
        svg += `<g transform="translate(${a} ${b})"><path d="M-10 0 Q0 ${-h * 2} 10 0Q0 10 -10 0Z" fill="var(--scene-144)"/><path d="M0 5V-${h - 2}Q10 -10 10 0Q6 5 0 5" fill="var(--scene-96)"/></g>`;
    }
    for (const [z, h, n] of [
        [-22, 6, 80],
        [-16, 10, 192],
        [-6, 6, 240],
    ])
        box(0, 0, z, 206, 206, h, 255, n, n === 80 ? 48 : n - 16);
    svg += '<g opacity=".23" stroke-width=".6">';
    for (let i = 1; i < 10; i++)
        for (const [x, y] of [
            [20.6 * i, 0],
            [0, 20.6 * i],
        ])
            svg += `<path d="M${p(x, y).join(',')}L${p(x || 206, y || 206).join(',')}"/>`;
    svg += '</g>';
    tree(8, 95, 40);
    box(19, 18, 0, 135, 101, 94);
    box(16, 15, 94, 141, 107, 6, 255, 192, 144);
    box(22, 21, 100, 129, 95, 1, 224);
    box(34, 30, 101, 38, 25, 10);
    for (let i = 0; i < 6; i++) box(38 + i * 5, 33, 111, 2, 18, 1, 128);
    for (let i = 0; i < 3; i++) {
        const y = 25 + i * 31;
        box(154, y, 13, 2, 26, 58, 240, 144, 80);
        box(156, y + 2, 16, 1, 22, 52, 240, 144, 208);
        box(157, y + 2, 52, 1, 22, 2, 144, 80, 80);
        box(157, y + 12, 16, 1, 2, 52, 144, 80, 80);
        box(154, y - 1, 10, 6, 28, 3);
    }
    box(25, 119, 0, 30, 2, 69, 160, 80);
    box(28, 121, 12, 24, 1, 54, 255, 208);
    box(29, 123, 31, 3, 2, 8);
    box(60, 119, 18, 86, 2, 50, 240, 80);
    box(62, 121, 20, 82, 1, 45, 255, 192);
    for (let x = 64; x < 145; x += 20) box(x, 122, 20, 2, 1, 45, 255, 96);
    box(58, 119, 14, 90, 10, 4);
    box(72, 123, 18, 29, 5, 17, 255, 112);
    box(74, 128, 23, 25, 1, 6, 240, 48);
    for (const x of [78, 85, 92]) pole(x, 126, 35, 5, 3, 240);
    for (let i = 0; i < 3; i++) box(110 + i * 10, 124, 18, 7, 4, 9, 255, 240);
    box(19, 119, 75, 135, 3, 17, 255, 48);
    svg += `<text transform="translate(${p(87, 123, 79).join(',')}) skewY(26.565)" text-anchor="middle" font-size="13" letter-spacing="5" fill="var(--scene-255)" stroke="none">CAFÉ</text>`;
    for (let x = 21; x < 151; x += 10) {
        const n = x % 20 === 1 ? 255 : 112;
        face(
            [
                [x, 122, 73],
                [x + 10, 122, 73],
                [x + 10, 146, 61],
                [x, 146, 61],
            ],
            n,
        );
        face(
            [
                [x, 146, 61],
                [x + 10, 146, 61],
                [x + 10, 146, 54],
                [x, 146, 54],
            ],
            n === 255 ? 224 : 80,
        );
    }
    tree(12, 156, 37);
    tree(181, 18, 47);
    tree(189, 49, 35);
    for (const [x, y] of [
        [81, 171],
        [137, 171],
        [178, 105],
    ]) {
        oval(x, y, 1, 11, 144);
        pole(x, y, 1, 20);
        pole(x, y, 21, 3, 15, 144);
        pole(x, y, 24, 5, 3, 224);
        oval(x, y, 29, 2, 80);
        for (const s of [-1, 1]) pole(x + s * 18, y, 1, 13, 6, 176);
    }
    box(35, 165, 0, 16, 9, 22, 240, 80);
    for (const z of [9, 12, 17]) box(38, 174, z, 10, 1, 1);
    tree(189, 188, 37);
    svg += '</g><g class="abstract">';
    const use = (k: string) => `<use href="#icon-${k}"/>`;
    // Iconoteka has no coffee bean, so this one is drawn on the same 24px grid with the same line.
    const bean =
        '<g transform="rotate(45 12 12)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt"><ellipse cx="12" cy="12" rx="6.75" ry="9.5"/><path d="M12 2.5C7.5 8 16.5 16 12 21.5"/></g>';
    // The diagram and the shared café shift display the same order and recipe.
    const nodes: [x: number, y: number, label: string, detail: string, art: string][] = [
        [66, 61, 'Customer', '', use('user')],
        [270, 61, 'Order', '#42', use('receipt')],
        [474, 61, 'Barista', '', use('staff')],
        [270, 211, 'Drink', 'Cappuccino', use('cup')],
        [102, 321, 'Milk', recipes.Cappuccino.milk + ' ml', use('milk')],
        [438, 321, 'Beans', recipes.Cappuccino.beans + ' g', bean],
    ];
    const edges: [x: number, y: number, u: number, v: number, verb: string][] = [
        [102, 61, 233, 61, 'places'],
        [438, 61, 307, 61, 'takes'],
        [270, 141, 270, 175, 'includes'],
        [229, 229, 136, 298, 'uses'],
        [311, 229, 404, 298, 'uses'],
    ];
    svg += '<g stroke-width="1.6">';
    for (const [x, y, u, v, verb] of edges) {
        const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI;
        const dx = x === u ? 48 : x === 229 ? -24 : x === 311 ? 24 : 0;
        svg += `<g class="relation"${u === 136 ? ' data-milk=""' : ''}><path d="M${x} ${y}L${u} ${v}"/><path transform="translate(${u} ${v}) rotate(${angle})" d="M-8-4 0 0-8 4"/><text text-anchor="middle" x="${(x + u) / 2 + dx}" y="${(y + v) / 2 + (x === u ? 5 : -11)}" font-size="16" stroke="none" fill="currentColor">${verb}</text></g>`;
    }
    svg += '</g>';
    for (const [x, y, label, detail, art] of nodes) {
        const focus = label === 'Drink';
        svg += `<g transform="translate(${x} ${y})"${label === 'Milk' ? ' data-milk=""' : ''}><g class="entity">
            <circle r="28" stroke-width="1.6" fill="${focus ? 'currentColor' : 'var(--canvas)'}"/>
            <g transform="translate(-16.8 -16.8) scale(1.4)" fill="currentColor" stroke="none"${focus ? ' color="var(--canvas)"' : ''}>${art}</g>
            <text text-anchor="middle" y="51" font-size="21" stroke="none" fill="currentColor">${label === 'Drink' ? '' : label}</text>`;
        if (detail)
            svg += `<text data-fact="${label}" text-anchor="middle" y="${focus ? 53 : 71}" font-size="${focus ? 21 : 18}" stroke="none" fill="currentColor">${detail}</text>`;
        svg += '</g></g>';
    }
    return svg + '</g></svg>';
}
