import { type FetchLike } from "./client/api";
import { requireElement } from "./dom";


export class Dashboard {
    private cat: HTMLSelectElement;
    private addCat: HTMLButtonElement;
    private filter: HTMLSelectElement;
    private archivedCat: HTMLUListElement;
    private prescribedMed: HTMLInputElement;
    private filterLocation: HTMLInputElement;
    private message: HTMLElement

    private fetchLike: FetchLike;

    public constructor(document: Document, fetchLike: FetchLike) {
        this.cat = requireElement<HTMLSelectElement>(document, "#cat");
        this.addCat = requireElement<HTMLButtonElement>(document, "#add-cat");
        this.filter = requireElement<HTMLSelectElement>(document, "#filter");
        this.archivedCat = requireElement<HTMLUListElement>(document, "#archived-cats");
        this.prescribedMed = requireElement<HTMLInputElement>(document, "#prescribed-med");
        this.filterLocation = requireElement<HTMLInputElement>(document, "#filter-location");
        this.message = requireElement<HTMLElement>(document, "#message");
        this.fetchLike = fetchLike;
    }

    /**
	 * Fills the cat picker from the service, connects the controls, and
	 * shows the registry's first cat. A service error goes in the message.
	 *
	 * @returns {Promise<void>} settles once the picker is filled and the first cat is shown
	 */
    public start(): Promise<void> {
        const cats = await getCats(this.fetchLike);
    }

}