import plates from '../content/plates.json';
const tile =
    '<path d="M6 76l54-27 54 27v5l-54 27L6 81Z" fill="var(--rim)"/><path d="M6 76l54 27 54-27-54-27Z" fill="var(--face)"/><path d="M60 103v5"/>';
const box = (x, y, w, d, h) =>
    `<g transform="translate(${x} ${y})"><path d="M0 0l${w} ${w / 2}v-${h}l-${w} -${w / 2}Z" fill="var(--front)"/><path d="M${w} ${w / 2}l${d} -${d / 2}v-${h}l-${d} ${d / 2}Z" fill="var(--side)"/><path d="M0 -${h}l${d} -${d / 2} ${w} ${w / 2} -${d} ${d / 2}Z" fill="var(--face)"/></g>`;
const ticket =
    box(25, 68, 42, 30, 3) + '<path d="M46 56l29 14m-35-11 15 7.5m-21-4.5 13 6.5M52 71l12 6" />';
const dial =
    '<g transform="translate(60 53) skewY(-12)"><circle r="29" fill="var(--side)"/><circle cx="-4" r="28"/><circle cx="-4" r="23"/>';
const objects = {
    ticket,
    stack: [12, 8, 4, 0].map((y) => `<g transform="translate(0 ${y})">${ticket}</g>`).join(''),
    cup: '<ellipse cx="60" cy="77" rx="32" ry="12" fill="var(--side)"/><ellipse cx="60" cy="74" rx="32" ry="12"/><path d="M76 50C106 34 104 72 75 69v-6c18 0 21-20 2-7Z"/><path d="M35 45Q37 79 52 78Q80 83 82 45Z" fill="var(--front)"/><ellipse cx="58.5" cy="45" rx="23.5" ry="9"/><ellipse cx="58.5" cy="46" rx="19" ry="6" fill="currentColor"/><path d="M50 30q-6-6 1-13m10 11q-6-7 1-13" fill="none"/>',
    milk:
        box(38, 73, 24, 20, 42) +
        '<path d="M38 31l10-18 24 12-10 18Z"/><path d="M62 43l10-18 10 8Z" fill="var(--side)"/><path d="M48 13V8l24 12v5Z"/><path d="M38 46l24 12v14L38 60Z" fill="currentColor"/><path d="M68 60l8-4m-8 8 8-4m-8 8 8-4"/>',
    machine:
        box(20, 68, 51, 28, 6) +
        box(34, 59, 35, 15, 31) +
        box(20, 40, 51, 28, 24) +
        '<path d="M25 25l41 20v8L25 33Z" fill="currentColor"/><path d="M39 50v8l-18 8m35-8v8l-19 9" stroke-width="3"/><path d="M78 47l13-7m-13 11 13-7m-13 11 13-7"/>',
    person: '<ellipse cx="60" cy="80" rx="24" ry="9" fill="var(--side)"/><path d="M44 77V48l-9 17-5-4 13-26 25-2 19 23-5 6-12-13 2 28Z" fill="var(--front)"/><path d="M51 37v16l14 5V39l4 3v17l6 17q-11 12-33 2l5-24V38Z" fill="currentColor"/><circle cx="58" cy="24" r="14"/><path d="M44 26Q40 4 63 10q13 4 9 15l-10-8-9 6v7Z" fill="currentColor"/>',
    shelf:
        box(22, 66, 52, 23, 47) +
        [0, 1, 2]
            .map(
                (i) =>
                    `<path transform="translate(0 ${14 * i})" d="M26 25l44 22v10L26 35Z" fill="var(--side)"/>`,
            )
            .join(''),
    chart: [0, 1, 2].map((i) => box(26 + i * 17, 65 + i * 8, 12, 18, 17 + i * 17)).join(''),
    clock: dial + '<path d="M-4-16V0l13 7M-4-23v3M16 0h3M-4 20v3M-27 0h3"/></g>',
    meter:
        dial +
        '<path d="M-22 0a18 18 0 0 1 36 0M-4 0l13-14M-12 11h16"/><circle cx="-4" r="2" fill="currentColor"/></g>',
    check: dial + '<path d="M-16 0l9 10L9-10" stroke-width="4" fill="none"/></g>',
    stop: dial + '<path d="M-14-10L6 10M6-10l-20 20" stroke-width="4"/></g>',
};
export function plate(id) {
    const parts = plates[id].map(([key, label]) => {
        if (!objects[key]) throw Error(key);
        return `<div><svg viewBox="0 0 120 114" aria-hidden="true" stroke="currentColor" fill="var(--face)" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.25">${tile + objects[key]}</svg><span>${label.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</span></div>`;
    });
    return (
        '<figure class="plate" data-plate="' +
        id +
        '">' +
        parts.join('<i aria-hidden="true"></i>') +
        '</figure>'
    );
}
