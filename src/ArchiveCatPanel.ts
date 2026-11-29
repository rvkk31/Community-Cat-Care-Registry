import { Result } from "@ubccpsc/210-toolkit";
import { CatApi } from "./client/api";
import { requireElement } from "./dom";

export class ArchiveCatPanel {
	private archiveCatButton: HTMLButtonElement;
	private archiveCatForm: HTMLFormElement;
	private archiveReason: HTMLInputElement;
	private cancelArchive: HTMLButtonElement;

	private catApi: CatApi;
	private selectedId: () => string;
	private refresh: () => Promise<Result<void, string>>;
	private refreshPicker: () => Promise<Result<void, string>>;
	private refreshArchivePicker: () => Promise<Result<void, string>>;
	private message: HTMLElement;

	/**
	 * Initializes the archive cat panel's HTML elements, API access, and callbacks.
	 *
	 * @param {Document} document the HTML document
	 * @param {FetchLike} fetchLike the function to send requests with
	 * @param {() => string} selectedId retrieves the currently selected cat's ID
	 * @param {() => Promise<Result<void, string>>} refresh refreshes the selected cat's information
	 * @param {() => Promise<void>} refreshPicker refreshes the active cats dropdown
	 * @param {() => Promise<void>} refreshArchivePicker refreshes the archived cats list
	 */
	public constructor(
		document: Document,
		catApi: CatApi,
		selectedId: () => string,
		refresh: () => Promise<Result<void, string>>,
		refreshPicker: () => Promise<Result<void, string>>,
		refreshArchivePicker: () => Promise<Result<void, string>>,
	) {
		this.archiveCatButton = requireElement<HTMLButtonElement>(document, "#archive-cat");
		this.archiveCatForm = requireElement<HTMLFormElement>(document, "#archive-cat-form");
		this.archiveReason = requireElement<HTMLInputElement>(document, "#archive-reason");
		this.cancelArchive = requireElement<HTMLButtonElement>(document, "#cancel-archive");
		this.message = requireElement<HTMLElement>(document, "#message");

		this.catApi = catApi;
		this.selectedId = selectedId;
		this.refresh = refresh;
		this.refreshPicker = refreshPicker;
		this.refreshArchivePicker = refreshArchivePicker;
	}
	/**
	 * Registers event listeners for archiving and cancelling the archive operation.
	 * Submits the archive reason to the service and refreshes the active and
	 * archived cat lists after successful archiving. Displays errors if needed.
	 *
	 * @returns {void} registers the event listeners
	 */
	public start(): void {
		this.archiveCatButton.addEventListener("click", (): void => {
			this.archiveCatForm.hidden = false;
		});

		this.archiveCatForm.addEventListener("submit", async (event) => {
			event.preventDefault();

			const id = this.selectedId();
			const reason = this.archiveReason.value;

			const result = await this.catApi.archiveCatById(id, reason);

			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}

			// Refresh active cats
			const refreshPicker = await this.refreshPicker();
			if (refreshPicker.ok === false) {
				this.message.textContent = refreshPicker.error;
				return;
			}

			// Refresh archived cats
			const refreshArchivePicker = await this.refreshArchivePicker();
			if (refreshArchivePicker.ok === false) {
				this.message.textContent = refreshArchivePicker.error;
				return;
			}

			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
			this.archiveCatForm.reset();
			this.archiveCatForm.hidden = true;
			this.message.textContent = "";
		});

		this.cancelArchive.addEventListener("click", (): void => {
			this.archiveCatForm.reset();
			this.archiveCatForm.hidden = true;
			this.message.textContent = "";
		});
	}

	/**
	 * Resets and hides the archive form when the selected cat changes.
	 *
	 * @returns {void} clears the unfinished archive reason
	 */
	public resetForms(): void {
		this.archiveCatForm.reset();
		this.archiveCatForm.hidden = true;
	}
}
