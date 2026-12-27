// Keep the pages blank. Captions carry the meaning and any live values.
const form = `
<path d="M12 74V69L64 14l44 20v6L55 97Z" fill="var(--side)"/>
<path d="M12 69L64 11l44 23-53 58Z" fill="var(--front)"/>
<path d="M20 67l45-49 35 18-46 49Z"/>
<path d="M70 21l6-7 7 3q7-9 12 0l-3 5 6 3-6 8Z" fill="var(--side)"/>`;
// A kitchen ticket clipped to the order rail.
const ticket = `
<path d="M8 19L18 13L112 24V36L102 42L8 31Z" fill="var(--side)"/>
<path d="M8 19L102 30L112 24L18 13Z"/>
<path d="M8 19L102 30V42L8 31Z" fill="var(--front)"/>
<path d="M26 28L87 35V102L79 96L71 100L63 94L55 98L47 92L39 96L32 90L26 94Z"/>
<path d="M45 20L68 23V37L45 34Z" fill="currentColor"/>
<path d="M37 48L54 50M67 51L76 52M37 59L56 61M67 62L76 63M37 73L76 77" fill="none" stroke-width="2.4"/>`;
// A tabbed recipe card and a wire whisk.
const recipe = `
<path d="M10 32L20 26L21 19Q21 15 25 14L47 10Q51 9 52 14L54 18L89 12L96 17V77L17 92L10 87Z" fill="var(--side)"/>
<path d="M10 32L14 31V23Q14 19 18 18L41 14Q45 13 46 18L48 24L86 17Q90 16 90 21V78L10 92Z"/>
<path d="M22 53L53 47M22 65L43 61" stroke-width="2.5"/>
<g transform="translate(80 62) rotate(32)">
<path d="M-3 2C-32-35-8-51 0-51S32-35 3 2Z" fill="var(--front)"/>
<path d="M0 2C-12-25-8-51 0-51S12-25 0 2Z"/>
<rect x="-5" y="0" width="10" height="51" rx="5" fill="currentColor"/>
<path d="M-5 6H5" stroke="var(--face)"/></g>`;
const summary = `
<path d="M19 25L76 15L99 30V87L19 101Z" fill="var(--side)"/>
<path d="M15 20L73 10L95 26V82L15 96Z"/>
<path d="M73 10V30L95 26Z" fill="var(--front)"/>
<path d="M29 39L51 35" stroke-width="5"/>
<path d="M29 54L80 45M29 65L80 56M29 76L58 71" stroke-width="2.4"/>`;
const suggestion = `
<path d="M49 77C49 62 34 61 34 42A26 26 0 0 1 86 42C86 61 71 62 71 77Z"/>
<path d="M56 77L52 45L60 51L68 45L64 77M60 3V9M20 42H11M100 42H109M26 10L32 17M94 10L88 17M21 72L28 65M99 72L92 65" stroke-width="2.8" fill="none"/>
<path d="M48 77H72V91L65 99H55L48 91Z" fill="var(--front)"/>
<path d="M48 84H72M48 91H72M56 100H64" stroke-width="3"/>`;
const sheet = `<path d="M25 13h51l18 18v69H25Z"/><path d="M76 13v18h18Z" fill="var(--front)"/>`;
const note = (mark: string) => sheet + mark;
const rule = (count: number) =>
    note(
        Array.from(
            { length: count },
            (_, i) => `<path d="M43 ${51 + i * 23}l8 8 20-20" stroke-width="4" fill="none"/>`,
        ).join(''),
    );
export const paper = {
    form,
    order: ticket,
    recipe,
    ticket,
    summary,
    suggestion,
    language: `<path d="M13 20h69q7 0 7 7v34q0 7-7 7H45L26 82V68H13q-7 0-7-7V27q0-7 7-7Z" fill="var(--front)"/>
        <path d="M43 39h64q7 0 7 7v32q0 7-7 7h-8v15L80 85H43q-7 0-7-7V46q0-7 7-7Z"/>
        <path d="M60 53Q47 53 52 62L47 65L52 68Q47 77 60 77M90 53Q103 53 98 62L103 65L98 68Q103 77 90 77" fill="none" stroke-width="3"/>`,
    staff: note(
        '<path d="M51 87l4-16 39-39 12 12-39 39Z" fill="var(--front)"/><path d="M55 71l12 12m19-43 12 12"/>',
    ),
    policy: note(
        '<circle cx="72" cy="76" r="20" fill="var(--front)"/><path d="M61 76l8 8 14-17" fill="none" stroke-width="3"/>',
    ),
    one: rule(1),
    two: rule(2),
    reading: note('<path d="M43 68h7l6-16 8 27 5-11h9" fill="none" stroke-width="3"/>'),
    required: note('<path d="M45 44l28 13-28 13M45 80h28" fill="none" stroke-width="3"/>'),
    volume: note('<path d="M60 40Q32 75 60 81Q88 75 60 40Z" fill="var(--front)"/>'),
    query: note('<circle cx="58" cy="60" r="17"/><path d="M70 72l17 17" stroke-width="5"/>'),
    question: note(
        '<path d="M46 51a14 13 0 1 1 20 12q-6 3-6 10m0 10v1" fill="none" stroke-width="4"/>',
    ),
    records: [0, 1, 2]
        .map((i) => `<g transform="translate(${17 - i * 8} ${i * 7}) scale(.89)">${sheet}</g>`)
        .join(''),
    model:
        sheet +
        '<path d="M60 41v22M41 77V63h38v14" fill="none"/><circle cx="60" cy="41" r="9"/><rect x="33" y="72" width="16" height="16" rx="2"/><rect x="71" y="72" width="16" height="16" rx="2"/>',
    definition: note('<path d="M42 55h36M42 70h36" stroke-width="4"/>'),
    format: note('<path d="M39 46h42v38H39ZM39 65h42M54 46v38" fill="none"/>'),
    typeRule: note(
        '<path d="M60 43l19 11v20L60 85 41 74V54ZM41 54l19 11 19-11M60 65v20" fill="var(--front)"/>',
    ),
};
