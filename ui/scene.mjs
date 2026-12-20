// Isometric coordinates keep the floor, furniture and walls on a common grid.
import { recipes } from '../model/cafe.mjs';
export function scene() {
    let svg = `<svg class="plant" viewBox="0 0 540 395" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<defs>
<pattern id="tiles" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 0L44 22M44 0L0 22" stroke-width=".6" opacity=".3"/></pattern>
<radialGradient id="fade"><stop offset=".48" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
<mask id="gridmask"><rect width="540" height="395" fill="url(#fade)" stroke="none"/></mask>
<filter id="shadow" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<rect width="540" height="395" mask="url(#gridmask)" fill="url(#tiles)" stroke="none"/>
<path d="M49 150h8m-4 -4v8M437 83h8m-4 -4v8M479 288h8m-4 -4v8M112 318h8m-4 -4v8M316 36h8m-4 -4v8"/>
<g class="physical" stroke="var(--scene-48)" stroke-width=".95">
<path d="M62 249L270 145 478 249 270 353Z" filter="url(#shadow)" fill="currentColor" opacity=".32"/>`;
    const p = (x, y, z = 0) => [270 + x - y, 127 + (x + y) / 2 - z];
    const fill = (n) => (n ? `var(--scene-${n})` : 'none');
    function face(points, n) {
        svg += `<polygon points="${points.map((a) => p(...a)).join(' ')}" fill="${fill(n)}"/>`;
    }
    function box(x, y, z, w, d, h, top = 255, left = 224, right = 176) {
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
    function oval(x, y, z, r, n) {
        const [cx, cy] = p(x, y, z);
        svg += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r / 2}" fill="${fill(n)}"/>`;
    }
    function pole(x, y, z, h, r = 1.7, n = 80) {
        const [a, b] = p(x, y, z);
        svg += `<path d="M${a - r} ${b}q${r} ${r} ${2 * r} 0v-${h}h-${2 * r}Z" fill="${fill(n)}"/>`;
        oval(x, y, z + h, r, 255);
    }
    function tree(x, y, h) {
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
            svg += `<path d="M${p(x, y)}L${p(x || 206, y || 206)}"/>`;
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
    svg += `<text transform="translate(${p(87, 123, 79)}) skewY(26.565)" text-anchor="middle" font-size="13" letter-spacing="5" fill="var(--scene-255)" stroke="none">CAFÉ</text>`;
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
    const nodes = [
        [270, 65, 'Order', 'No. 42'],
        [124, 138, 'Customer', 'places order'],
        [416, 138, 'Barista', 'prepares drink'],
        [270, 211, 'Drink', 'Cappuccino'],
        [124, 284, 'Milk', recipes.Cappuccino.milk + ' ml'],
        [416, 284, 'Beans', recipes.Cappuccino.beans + ' g'],
    ];
    svg +=
        '<path d="M124 138L270 65 416 138 270 211 124 284M270 65V211L416 284" stroke-width="1.5" stroke-dasharray="4 4"/>';
    for (const [x, y, label, detail] of nodes) {
        svg += `<g transform="translate(${x} ${y})"><rect x="-65" y="-29" width="130" height="58" rx="8" fill="var(--paper)"/><text text-anchor="middle" stroke="none" fill="currentColor" font-size="19">${label}</text><text data-fact="${label}" y="18" text-anchor="middle" stroke="none" fill="var(--secondary)" font-size="14">${detail}</text></g>`;
    }
    return svg + '</g></svg>';
}
