// Keep the pages blank. Captions carry the meaning and any live values.
const form = `
<path d="M12 74V69L64 14l44 20v6L55 97Z" fill="var(--side)"/>
<path d="M12 69L64 11l44 23-53 58Z" fill="var(--front)"/>
<path d="M20 67l45-49 35 18-46 49Z"/>
<path d="M70 21l6-7 7 3q7-9 12 0l-3 5 6 3-6 8Z" fill="var(--side)"/>`;
const ticket = `
<path d="M25 24Q30 6 46 11L95 29Q108 35 100 54L50 36Z" fill="var(--front)"/>
<path d="M93 29Q108 33 100 54L90 50Z" fill="var(--side)"/>
<path d="M95 29Q79 24 78 47L76 81Q75 96 63 103L58 96L49 98L44 91L35 93L30 86L21 88L16 81Q27 75 27 60L29 27Q30 7 46 11Z"/>`;
const recipe = `
<path d="M6 62L48 23L114 55V64L71 104L6 71Z" fill="var(--side)"/>
<path d="M6 62L48 23L114 55L71 95Z" fill="var(--front)"/>
<path d="M9 58L48 21L111 51V61L71 98Q55 86 40 85Q25 72 9 68Z" fill="var(--front)"/>
<path d="M9 58L48 21Q65 23 80 42Q96 38 111 51L71 89Q57 76 40 77Q27 60 9 58Z"/>
<path d="M80 42L40 77V85M71 89V98" fill="none"/>
<path d="M53 79L37 96L37 89L30 90L44 77Z" fill="currentColor"/>`;
const sheet = `<path d="M25 13h51l18 18v69H25Z"/><path d="M76 13v18h18Z" fill="var(--front)"/>`;
const note = (mark) => sheet + mark;
const rule = (count) => note(
    Array.from({ length: count }, (_, i) =>
        `<path d="M43 ${51 + i * 23}l8 8 20-20" stroke-width="4" fill="none"/>`
    ).join(''),
);
export const paper = {
    form, order: ticket, recipe, ticket,
    language: `<path d="M13 20h69q7 0 7 7v34q0 7-7 7H45L26 82V68H13q-7 0-7-7V27q0-7 7-7Z" fill="var(--front)"/>
        <path d="M43 39h64q7 0 7 7v32q0 7-7 7h-8v15L80 85H43q-7 0-7-7V46q0-7 7-7Z"/>
        <path d="M60 53Q47 53 52 62L47 65L52 68Q47 77 60 77M90 53Q103 53 98 62L103 65L98 68Q103 77 90 77" fill="none" stroke-width="3"/>`,
    staff: note('<path d="M51 87l4-16 39-39 12 12-39 39Z" fill="var(--front)"/><path d="M55 71l12 12m19-43 12 12"/>'),
    policy: note('<circle cx="72" cy="76" r="20" fill="var(--front)"/><path d="M61 76l8 8 14-17" fill="none" stroke-width="3"/>'),
    one: rule(1),
    two: rule(2),
    reading: note('<path d="M43 68h7l6-16 8 27 5-11h9" fill="none" stroke-width="3"/>'),
    required: note('<path d="M45 44l28 13-28 13M45 80h28" fill="none" stroke-width="3"/>'),
    volume: note('<path d="M60 40Q32 75 60 81Q88 75 60 40Z" fill="var(--front)"/>'),
    query: note('<circle cx="58" cy="60" r="17"/><path d="M70 72l17 17" stroke-width="5"/>'),
    question: note('<path d="M46 51a14 13 0 1 1 20 12q-6 3-6 10m0 10v1" fill="none" stroke-width="4"/>'),
    suggestion: note('<path d="M51 78Q31 54 60 45Q89 54 69 78ZM53 85h14" fill="var(--front)"/>'),
    records: [0, 1, 2].map(i =>
        `<g transform="translate(${17 - i * 8} ${i * 7}) scale(.89)">${sheet}</g>`
    ).join(''),
    model:
        sheet +
        '<path d="M60 41v22M41 77V63h38v14" fill="none"/><circle cx="60" cy="41" r="9"/><rect x="33" y="72" width="16" height="16" rx="2"/><rect x="71" y="72" width="16" height="16" rx="2"/>',
    definition: note('<path d="M42 55h36M42 70h36" stroke-width="4"/>'),
    format: note('<path d="M39 46h42v38H39ZM39 65h42M54 46v38" fill="none"/>'),
    typeRule: note('<path d="M60 43l19 11v20L60 85 41 74V54ZM41 54l19 11 19-11M60 65v20" fill="var(--front)"/>'),
};
