import { Result } from "@ubccpsc/210-toolkit";
import { CatApi } from "./client/api";
import { requireElement } from "./dom";

export class NewCatPanel {
	private addNewCat: HTMLButtonElement;
	private addNewCatForm: HTMLFormElement;
	private newCatName: HTMLInputElement;
	private newCatId: HTMLInputElement;
	private newCatLocation: HTMLInputElement;
	private cancelAddNewCat: HTMLButtonElement;

	private catApi: CatApi;

	private refresh: () => Promise<Result<void, string>>;
	private hide: () => void;
	private refreshPicker: (id: string) => Promise<Result<void, string>>;
	private message: HTMLElement;

	/**
	 * Initializes the new cat panel's HTML elements, API access, and callbacks.
	 *
	 * @param {Document} document the HTML document
	 * @param {FetchLike} fetchLike the function to send requests with
	 * @param {() => Promise<void>} refresh displays the newly added cat's information
	 * @param {(id: string) => Promise<Result<void, string>>} refreshPicker refreshes the cat dropdown
	 * and selects the newly added cat
	 */
	public constructor(
		document: Document,
		catApi: CatApi,
		refresh: () => Promise<Result<void, string>>,
		hideRestInfo: () => void,
		refreshPicker: (id: string) => Promise<Result<void, string>>,
	) {
		this.addNewCat = requireElement<HTMLButtonElement>(document, "#add-cat");
		this.addNewCatForm = requireElement<HTMLFormElement>(document, "#add-cat-form");
		this.newCatName = requireElement<HTMLInputElement>(document, "#new-cat-name");
		this.newCatId = requireElement<HTMLInputElement>(document, "#new-cat-id");
		this.newCatLocation = requireElement<HTMLInputElement>(document, "#new-cat-location");
		this.cancelAddNewCat = requireElement<HTMLButtonElement>(document, "#cancel-add-cat");
		this.message = requireElement<HTMLElement>(document, "#message");

		this.catApi = catApi;
		this.refreshPicker = refreshPicker;
		this.refresh = refresh;
		this.hide = hideRestInfo;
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
			this.hide();
			this.addNewCatForm.hidden = false;
		});
		this.addNewCatForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const name = this.newCatName.value;
			const id = this.newCatId.value;
			const location = this.newCatLocation.value;
			const newCat = await this.catApi.addACat(id, name, location);
			if (newCat.ok === false) {
				this.message.textContent = newCat.error;
				return;
			}
			const refreshPicker = await this.refreshPicker(id);
			if (refreshPicker.ok === false) {
				this.message.textContent = refreshPicker.error;
				return;
			}
			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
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
