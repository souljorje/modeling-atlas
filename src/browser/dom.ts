// Element lookups that check the class at run time and narrow to it.
type ElementClass<T extends Element> = new () => T;

export function instance<T extends Element>(
    node: Element | null,
    type: ElementClass<T>,
    name: string,
): T {
    if (!(node instanceof type)) throw Error(`Expected ${type.name} for ${name}`);
    return node;
}
// These three are for elements that the page must have.
export const element = <T extends Element>(id: string, type: ElementClass<T>) =>
    instance(document.getElementById(id), type, '#' + id);
export const child = <T extends Element>(
    root: ParentNode,
    selector: string,
    type: ElementClass<T>,
) => instance(root.querySelector(selector), type, selector);
export const children = <T extends Element>(
    root: ParentNode,
    selector: string,
    type: ElementClass<T>,
) => Array.from(root.querySelectorAll(selector), (node) => instance(node, type, selector));
// For an element that a page can leave out.
export function optional<T extends Element>(id: string, type: ElementClass<T>) {
    const node = document.getElementById(id);
    return node instanceof type ? node : null;
}
export function field(id: string) {
    const node = document.getElementById(id);
    if (node instanceof HTMLInputElement || node instanceof HTMLSelectElement) return node;
    throw Error('Expected a form field for #' + id);
}
