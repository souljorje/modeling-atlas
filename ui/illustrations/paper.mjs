// Repeat the field names and positions when moving from a schema to a filled order.
function type(x, y, label, size = 11, anchor = 'start') {
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-family="var(--font-sans)" font-weight="500" stroke="none" fill="currentColor">${label}</text>`;
}
function form(filled) {
    return `<rect x="17" y="11" width="86" height="93" rx="6" fill="var(--front)"/>
 <rect x="22" y="17" width="76" height="81" rx="2"/>
 <rect x="43" y="7" width="34" height="13" rx="4" fill="var(--side)"/>
 ${type(30, 35, filled ? 'Order #42' : 'Order', 13)}
 ${type(30, 49, 'Drink')}<rect x="29" y="52" width="61" height="17" rx="2"/>
 ${filled ? type(33, 65, 'Latte', 12) : ''}<path d="M79 59l3 3 3-3" fill="none"/>
 ${type(30, 86, 'Qty')}<rect x="57" y="74" width="33" height="17" rx="2"/>${filled ? type(71, 87, '1', 12) : ''}`;
}
const language = `<rect x="5" y="13" width="110" height="88" rx="5"/>
<path d="M5 37h110M5 66h110M60 37v64" fill="none"/>
${type(60, 30, 'Field → Type', 13, 'middle')}
${type(32, 56, 'Drink', 12, 'middle')}${type(87, 56, 'Text', 12, 'middle')}
${type(32, 87, 'Qty', 12, 'middle')}${type(87, 87, 'Integer', 12, 'middle')}`;
const recipe = `<path d="M6 26q27-12 54 0 27-12 54 0v70q-27-9-54 1-27-10-54-1Z" fill="var(--side)"/>
<path d="M10 20q27-12 50 3 23-15 50-3v70q-27-9-50 6-23-15-50-6ZM60 23v73"/>
<path d="M40 36q15-4 2 8h-3M20 34h21q-2 14-11 14T20 34Z" fill="var(--front)"/>
<path d="M26 30v-4m7 4v-4M17 51h29M68 39h34M68 56h34M68 73h34" fill="none"/>
${type(16, 64, '18 g', 11)}${type(16, 78, '150 ml', 11)}
${type(67, 34, '1 Brew', 10)}${type(67, 51, '2 Froth', 10)}${type(67, 68, '3 Pour', 10)}`;
const sheet = `<path d="M25 13h51l18 18v69H25Z"/><path d="M76 13v18h18Z" fill="var(--front)"/>`;
function note(title, body) {
    return sheet + type(33, 45, title, 12) + body;
}
const lines = '<path d="M34 54h50M34 64h40M34 74h50M34 84h28"/>';
const rule = (n) =>
    note(
        'Checks',
        [0, 1]
            .map(
                (i) =>
                    `<g transform="translate(33 ${53 + i * 20})"><rect width="14" height="14" rx="2"/>${i < n ? '<path d="M3 7l3 3 6-7" stroke-width="2" fill="none"/>' : ''}<path d="M21 7h29"/></g>`,
            )
            .join(''),
    );
export const paper = {
    form: form(false),
    order: form(true),
    recipe,
    language,
    ticket:
        '<path d="M26 14h68v85l-9-5-9 5-8-5-8 5-9-5-9 5-8-5-8 5Z"/>' +
        type(60, 34, 'ORDER', 13, 'middle') +
        '<path d="M32 44h56" stroke-dasharray="3 3"/>' +
        type(60, 70, '#42', 24, 'middle') +
        '<path d="M36 81h48"/>',
    staff: note(
        'Notes',
        lines +
            '<path d="M58 87l4-14 33-33 9 9-33 33Z" fill="var(--front)"/><path d="M62 73l9 9m18-36 9 9"/>',
    ),
    policy: note(
        'Policy',
        '<path d="M34 54h50M34 62h30"/><circle cx="74" cy="79" r="12"/><path d="M67 79l5 5 9-11" fill="none" stroke-width="2"/>',
    ),
    one: rule(1),
    two: rule(2),
    reading: note('Milk', type(32, 70, '2,000 ml', 14)),
    required: note('Milk', type(33, 70, '≥ 150 ml', 13)),
    volume: note('Volume', type(33, 70, '0.15 L', 16)),
    query: note(
        'Find',
        '<circle cx="53" cy="65" r="12"/><path d="M62 74l13 13" stroke-width="4"/>',
    ),
    question: note('Why', type(59, 84, '?', 38, 'middle')),
    suggestion: note(
        'Draft',
        '<path d="M34 56h50M34 64h35M34 72h25" stroke-dasharray="4 3"/>' + type(76, 91, '?', 22),
    ),
    records: [0, 1, 2]
        .map(
            (i) =>
                `<g transform="translate(${12 - i * 8} ${i * 6}) scale(.93)">${note('Log', lines)}</g>`,
        )
        .join(''),
    model:
        sheet +
        '<path d="M60 41v22M41 77V63h38v14" fill="none"/><circle cx="60" cy="41" r="9"/><rect x="33" y="72" width="16" height="16" rx="2"/><rect x="71" y="72" width="16" height="16" rx="2"/>',
    definition: note('Term', type(33, 70, '≔', 21) + '<path d="M54 64h29M34 81h49"/>'),
    format: note('Fields', '<path d="M34 52h50v38H34ZM34 65h50M34 78h50M53 52v38" fill="none"/>'),
    typeRule: note('Type', type(34, 64, 'is a', 13) + type(33, 82, 'machine', 12)),
};
