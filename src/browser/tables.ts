import { children } from './dom.ts';

// Attributes shared by every glossary row are set here once instead of being repeated in the HTML.
// Explicit roles keep table semantics when the mobile layout changes display to block.
for (const table of children(document, '.terms', HTMLTableElement)) {
    table.setAttribute('role', 'table');
    for (const group of table.querySelectorAll('thead, tbody'))
        group.setAttribute('role', 'rowgroup');
    for (const row of table.rows) {
        row.setAttribute('role', 'row');
        for (const cell of row.cells)
            cell.setAttribute('role', cell.tagName === 'TH' ? 'columnheader' : 'cell');
        const button = row.querySelector('.inspect');
        if (!(button instanceof HTMLElement)) continue;
        button.dataset.inspect = row.id;
        button.setAttribute('aria-haspopup', 'dialog');
    }
}
