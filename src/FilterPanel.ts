import { type CatSummary, type FetchLike, getAttentionCats, getCats, getCatsByMed } from "./client/api";
import { requireElement } from "./dom";

export class FilterPanel {
	private filter: HTMLSelectElement;
	private filterLocation: HTMLInputElement;
	private filterLocationForm: HTMLFormElement;
	private prescribedMed: HTMLInputElement;
	private filterByMedForm: HTMLFormElement;
	private applyFilter: HTMLButtonElement;
	private message: HTMLElement;
	private onFilter: (summaries: CatSummary[]) => void;
	private fetchLike: FetchLike;

	/**
	 * Initializes the filter panel's HTML elements, API access, and callback.
	 *
	 * @param {Document} document the HTML document
	 * @param {FetchLike} fetchLike the function to send requests with
	 * @param {(summaries: CatSummary[]) => void} onFilter updates the cat
	 *   dropdown with the filtered cats and hides the previous cat's details
	 */
	public constructor(document: Document, fetchLike: FetchLike, onFilter: (summaries: CatSummary[]) => void) {
		this.filter = requireElement<HTMLSelectElement>(document, "#filter");
		this.filterLocationForm = requireElement<HTMLFormElement>(document, "#location-filter");
		this.prescribedMed = requireElement<HTMLInputElement>(document, "#filter-by-med");
		this.filterLocation = requireElement<HTMLInputElement>(document, "#filter-location");
		this.filterByMedForm = requireElement<HTMLFormElement>(document, "#medicine-filter");
		this.applyFilter = requireElement<HTMLButtonElement>(document, "#apply-filter");
		this.message = requireElement<HTMLElement>(document, "#message");
		this.onFilter = onFilter;
		this.fetchLike = fetchLike;
	}
	/**
	 * Registers event listeners for selecting and applying cat filters.
	 * Filters cats by location or prescribed medication, updates the cat
	 * dropdown through the callback, and displays errors if requests fail.
	 * Resets and hides the filter inputs after successful filtering.
	 *
	 * @returns {void} registers the event listeners
	 */
	public start(): void {
		this.filter.addEventListener("change", (): void => {
			this.filterLocationForm.hidden = this.filter.value !== "need-attention";
			this.filterByMedForm.hidden = this.filter.value !== "prescribed-med";
		});
		this.applyFilter.addEventListener("click", async (): Promise<void> => {
			let result;
			if (this.filter.value === "all") {
				result = await getCats(this.fetchLike);
			} else if (this.filter.value === "need-attention") {
				const location = this.filterLocation.value;
				result = await getAttentionCats(this.fetchLike, location);
			} else if (this.filter.value === "prescribed-med") {
				const medName = this.prescribedMed.value;
				result = await getCatsByMed(this.fetchLike, medName);
			} else {
				return;
			}
			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}
			this.onFilter(result.value);
			this.filter.value = "all";
			this.filterLocationForm.reset();
			this.filterByMedForm.reset();

			this.filterLocationForm.hidden = true;
			this.filterByMedForm.hidden = true;

			this.message.textContent = "";
		});
	}
}
