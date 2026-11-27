import { addACat, type FetchLike, getCats } from "./client/api";
import { requireElement } from "./dom";

export class NewCatPanel {
	private addNewCat: HTMLButtonElement;
	private addNewCatForm: HTMLFormElement;
	private newCatName: HTMLInputElement;
	private newCatId: HTMLInputElement;
	private newCatLocation: HTMLInputElement;
	private cancelAddNewCat: HTMLButtonElement;

	private fetchLike: FetchLike;

	private refresh: () => Promise<void>;
	private refreshPicker: (id: string) => Promise<void>;
	private message: HTMLElement;

	/**
	 * Initializes the new cat panel's HTML elements, API access, and callbacks.
	 *
	 * @param {Document} document the HTML document
	 * @param {FetchLike} fetchLike the function to send requests with
	 * @param {() => Promise<void>} refresh displays the newly added cat's information
	 * @param {(id: string) => Promise<void>} refreshPicker refreshes the cat dropdown
	 * and selects the newly added cat
	 */
	public constructor(
		document: Document,
		fetchLike: FetchLike,
		refresh: () => Promise<void>,
		refreshPicker: (id: string) => Promise<void>,
	) {
		this.addNewCat = requireElement<HTMLButtonElement>(document, "#add-cat");
		this.addNewCatForm = requireElement<HTMLFormElement>(document, "#add-cat-form");
		this.newCatName = requireElement<HTMLInputElement>(document, "#new-cat-name");
		this.newCatId = requireElement<HTMLInputElement>(document, "#new-cat-id");
		this.newCatLocation = requireElement<HTMLInputElement>(document, "#new-cat-location");
		this.cancelAddNewCat = requireElement<HTMLButtonElement>(document, "#cancel-add-cat");
		this.message = requireElement<HTMLElement>(document, "#message");

		this.fetchLike = fetchLike;
		this.refreshPicker = refreshPicker;
		this.refresh = refresh;
	}

	/**
	 * Registers event listeners for adding and cancelling a new cat.
	 * Submits new cats to the service, refreshes the picker and cat details
	 * after successful registration, and displays errors if needed.
	 *
	 * @returns {void} registers the event listeners
	 */
	public addCat(): void {
		this.addNewCat.addEventListener("click", (): void => {
			this.addNewCatForm.hidden = false;
		});
		this.addNewCatForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const name = this.newCatName.value;
			const id = this.newCatId.value;
			const location = this.newCatLocation.value;
			const newCat = await addACat(this.fetchLike, id, name, location);
			if (newCat.ok === false) {
				this.message.textContent = newCat.error;
				return;
			}
			await this.refreshPicker(id);
			await this.refresh();
			this.addNewCatForm.reset();
			this.addNewCatForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelAddNewCat.addEventListener("click", (): void => {
			this.addNewCatForm.reset();
			this.addNewCatForm.hidden = true;
			this.message.textContent = "";
		});
	}
}
