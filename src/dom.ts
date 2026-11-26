/**
 * Find an element the page must have.
 * `document.querySelector` returns null for a missing element. 
 *
 *   const picker = requireElement<HTMLSelectElement>(document, "#station");
 *
 * @param {Document} document the page
 * @param {string} selector a CSS selector, such as "#station"
 * @returns {T} the first matching element
 * @throws {Error} "the page has no element matching <selector>" if there is none
 */
export function requireElement<T extends Element>(document: Document, selector: string): T {
	const found = document.querySelector(selector);
	if (found === null) {
		throw new Error("the page has no element matching " + selector);
	}
	return found as T;
}
