const dial = '<circle cx="60" cy="56" r="38" fill="var(--front)"/><circle cx="60" cy="56" r="33"/>';
export const status = {
    clock:
        dial +
        '<path d="M60 33v23l16 9M60 24v4m0 56v4M28 56h4m56 0h4" stroke-width="3" fill="none"/>',
    meter:
        dial +
        '<path d="M36 55a24 24 0 0 1 48 0M60 56l14-16M48 72h24" stroke-width="2.5" fill="none"/><circle cx="60" cy="56" r="4" fill="currentColor"/>',
    check: dial + '<path d="M42 55l12 13 24-26" stroke-width="5" fill="none"/>',
    stop: dial + '<path d="M46 42l28 28m0-28L46 70" stroke-width="5"/>',
    costs: [
        [76, 64, 5],
        [35, 81, 3],
        [82, 91, 1],
    ]
        .map(([x, y, n]) =>
            Array.from(
                { length: n },
                (_, i) =>
                    `<g transform="translate(${x} ${y - 9 * i})">
                <path d="M-24 0v8a24 11 0 0 0 48 0V0Z" fill="var(--front)"/>
                <ellipse rx="24" ry="11"/>
            </g>`,
            ).join(''),
        )
        .join(''),
    chart: [25, 44, 63]
        .map(
            (h, i) =>
                `<g transform="translate(${23 + i * 36} ${92 - i * 4})">
            <path d="M-14 0v-${h}l14 7v${h}Z" fill="var(--front)"/>
            <path d="M0 7v-${h}l14-7v${h}Z" fill="var(--side)"/>
            <path d="M-14 -${h}l14-7 14 7-14 7Z"/>
        </g>`,
        )
        .join(''),
    tools: '<path d="M29 15a22 22 0 0 0 21 33l39 42a7 7 0 0 0 10-10L57 40A22 22 0 0 0 39 9l9 15-12 6Z" fill="var(--front)"/><path d="M18 91q-5-5 3-12l28-26 10 10-26 28q-8 8-15 0Z" fill="currentColor"/><path d="M52 55l32-33 3-8 14-6-6 14-8 3-32 34Z"/>',
};
