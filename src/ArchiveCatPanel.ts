import { archiveCatById, type FetchLike } from "./client/api";
import { requireElement } from "./dom";

export class ArchiveCatPanel {
	private archiveCatButton: HTMLButtonElement;
	private archiveCatForm: HTMLFormElement;
	private archiveReason: HTMLInputElement;
	private cancelArchive: HTMLButtonElement;

	private fetchLike: FetchLike;
	private selectedId: () => string;
	private refresh: () => Promise<void>;
	private refreshPicker: () => Promise<void>;
	private refreshArchivePicker: () => Promise<void>;
	private message: HTMLElement;

	/**
	 * Initializes the archive cat panel's HTML elements, API access, and callbacks.
	 *
	 * @param {Document} document the HTML document
	 * @param {FetchLike} fetchLike the function to send requests with
	 * @param {() => string} selectedId retrieves the currently selected cat's ID
	 * @param {() => Promise<void>} refresh refreshes the selected cat's information
	 * @param {() => Promise<void>} refreshPicker refreshes the active cats dropdown
	 * @param {() => Promise<void>} refreshArchivePicker refreshes the archived cats list
	 */
	public constructor(
		document: Document,
		fetchLike: FetchLike,
		selectedId: () => string,
		refresh: () => Promise<void>,
		refreshPicker: () => Promise<void>,
		refreshArchivePicker: () => Promise<void>,
	) {
		this.archiveCatButton = requireElement<HTMLButtonElement>(document, "#archive-cat");
		this.archiveCatForm = requireElement<HTMLFormElement>(document, "#archive-cat-form");
		this.archiveReason = requireElement<HTMLInputElement>(document, "#archive-reason");
		this.cancelArchive = requireElement<HTMLButtonElement>(document, "#cancel-archive");
		this.message = requireElement<HTMLElement>(document, "#message");

		this.fetchLike = fetchLike;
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

			const result = await archiveCatById(this.fetchLike, id, reason);

			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}

			// Refresh active cats
			await this.refreshPicker();

			// Refresh archived cats
			await this.refreshArchivePicker();

			await this.refresh();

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
}
