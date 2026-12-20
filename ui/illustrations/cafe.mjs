// All objects share a 120 × 114 optical box, transparent ground and the page's ink.
const espresso = `
<path d="M27 82v10h9v-7m52-5v10h9V77" fill="currentColor"/>
<path d="M21 31l64 4v57H21Z" fill="var(--front)"/>
<path d="M85 35l16-8v57l-16 8Z" fill="var(--side)"/>
<path d="M34 47h42v33H34Z" fill="var(--side)"/>
<path d="M21 78h64v14H21zM21 78l13-7h42l9 7Z"/>
<path d="M30 76l6-3m2 3 6-3m2 3 6-3m2 3 6-3m2 3 6-3m2 3 6-3M22 85h62" fill="none"/>
<path d="M15 24l15-8h70l5 4-16 8H18Z"/>
<path d="M89 28l16-8v25l-16 7Z" fill="var(--side)"/>
<path d="M16 24h70q4 0 4 5v22H16q-3 0-3-4V28q0-4 3-4Z"/>
<path d="M14 45h75v6H14zM93 32l9-4m-9 8 9-4m-9 8 9-4" fill="var(--front)"/>
<circle cx="29" cy="35" r="7" fill="var(--front)"/><path d="M29 35l3-4M24 36a5 5 0 0 1 10 0" fill="none"/>
<rect x="42" y="30" width="24" height="10" rx="2" fill="currentColor"/>
<path d="M48 33v4m6-4v4m6-4v4" stroke="var(--face)"/>
<circle cx="78" cy="35" r="5" fill="var(--side)"/><path d="M78 35v-4"/>
<path d="M42 51h22l-3 6H45ZM53 57v5M45 54L24 60" fill="var(--front)"/>
<path d="M36 57L10 64" stroke-width="5"/>
<path d="M76 51v9l7 8v6" stroke-width="3" fill="none"/>
<path d="M61 64q12-2 2 6h-4M42 63h21q-1 12-10 12T42 63"/>
<ellipse cx="52.5" cy="63" rx="10.5" ry="2" fill="currentColor"/>
<path d="M30 18v-6h63v6M35 11q0 10 8 10t8-10Zm20 0q0 10 8 10t8-10Z"/>
<path d="M51 13q7 0-1 5m21-5q7 0-1 5" fill="none"/>`;
const grinder = `
<path d="M33 13h54l-9 29H42Z" fill="var(--front)"/><path d="M37 24q8-7 20-2t26 0l-5 20H42Z" fill="var(--side)"/>
<rect x="31" y="10" width="58" height="6" rx="3"/><path d="M47 42h26v8H47Z" fill="currentColor"/>
<path d="M37 51h46l6 43H31Z" fill="var(--front)"/><rect x="31" y="90" width="58" height="7" rx="2"/>
<circle cx="60" cy="58" r="14"/><circle cx="60" cy="58" r="9" fill="var(--side)"/><path d="M60 58l5-6M53 71h14v7H53Z"/>
<path d="M43 81h34l-3 9H46Z" fill="var(--side)"/><path d="M43 84H20" stroke-width="4"/>
<g fill="currentColor"><ellipse cx="49" cy="28" rx="3" ry="2"/><ellipse cx="63" cy="35" rx="3" ry="2"/><ellipse cx="73" cy="28" rx="3" ry="2"/></g>`;
const cup = `<path d="M80 47c32-12 30 26-4 24l2-7c21 0 23-17 2-10Z"/>
<path d="M26 44Q29 88 56 88T86 44Z" fill="var(--front)"/>
<ellipse cx="56" cy="44" rx="30" ry="11"/><ellipse cx="56" cy="46" rx="25" ry="7" fill="currentColor"/>
<path d="M44 26q-6-5 0-12m13 12q-6-5 0-12m13 12q-6-5 0-12" fill="none"/>
<path d="M34 59q5 15 15 17" fill="none" stroke="var(--face)" stroke-width="3"/>`;
const milk = `<path d="M32 39h36v60H32Z"/><path d="M68 39l19-9v60l-19 9Z" fill="var(--side)"/>
<path d="M32 39l10-20h36L68 39Z" fill="var(--front)"/><path d="M68 39l10-20 9 11Z"/><path d="M42 19v-7h36v7Z"/>
<path d="M32 79q8-6 18 0t18 0v14H32Z" fill="currentColor"/>
<path d="M50 47Q32 70 50 71Q68 70 50 47Z" fill="var(--side)"/><path d="M73 73l9-4m-9 10 9-4m-9 10 9-4"/>`;
const person = `<path d="M22 91q1-32 27-33h22q26 2 27 33q-35 20-76 0Z" fill="var(--front)"/>
<path d="M51 51v12l9 8 9-8V51Z"/><path d="M38 32q0 25 22 26t22-26Q82 13 60 13T38 32Z"/>
<path d="M39 43Q24 8 59 10q29-1 23 31l-8-10q-10 0-18-10-3 10-17 12Z" fill="currentColor"/>
<path d="M51 37v2m17-2v2m-13 8q5 4 10 0M36 95V81m48 14V81" fill="none" stroke-width="2"/>`;
export const cafe = {
    espresso,
    grinder,
    cup,
    milk,
    person,
    barista:
        person + '<path d="M43 61l5-2 3 17h18l3-17 5 2-4 36q-13 4-26 0Z" fill="currentColor"/>',
    machines: `<g transform="translate(0 17) scale(.68)">${espresso}</g><g transform="translate(59 14) scale(.7)">${grinder}</g>`,
    equipment: `<g transform="translate(1 10) scale(.73)">${espresso}</g><g transform="translate(67 22) scale(.56)">${grinder}</g><g transform="translate(36 60) scale(.47)">${cup}</g>`,
    team: [
        [-1, 1],
        [52, 1],
        [17, 23],
    ]
        .map(
            ([x, y], i) =>
                `<g transform="translate(${x} ${y}) scale(${i === 2 ? 0.72 : 0.56})">${person}</g>`,
        )
        .join(''),
};
