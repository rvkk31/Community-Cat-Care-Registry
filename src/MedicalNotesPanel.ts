import { Result } from "@ubccpsc/210-toolkit";
import { CatApi } from "./client/api";
import { requireElement } from "./dom";

export class MedicalNotesPanel {
	private catMedicalNotes: HTMLUListElement;
	private addMedNote: HTMLButtonElement;
	private addMedNoteForm: HTMLFormElement;
	private medNoteContent: HTMLInputElement;
	private cancelAddMedNote: HTMLButtonElement;
	private deleteMedNote: HTMLButtonElement;
	private deleteMedNoteForm: HTMLFormElement;
	private deleteMedNoteNumber: HTMLInputElement;
	private cancelDeleteMedNote: HTMLButtonElement;

	private catApi: CatApi;
	private selectedId: () => string;
	private refresh: () => Promise<Result<void, string>>;
	private message: HTMLElement;

	/**
	 * Initializes the medical notes panel's HTML elements, API access, and callbacks.
	 *
	 * @param {Document} document the HTML document
	 * @param {FetchLike} fetchLike the function to send requests with
	 * @param {() => string} selectedId retrieves the currently selected cat's ID
	 * @param {() => Promise<Result<void, string>>} refresh refreshes the selected cat's information
	 */
	public constructor(
		document: Document,
		catApi: CatApi,
		selectedId: () => string,
		refresh: () => Promise<Result<void, string>>,
	) {
		this.catMedicalNotes = requireElement<HTMLUListElement>(document, "#cat-medical-notes");
		this.addMedNote = requireElement<HTMLButtonElement>(document, "#add-med-note");
		this.addMedNoteForm = requireElement<HTMLFormElement>(document, "#add-med-note-form");
		this.medNoteContent = requireElement<HTMLInputElement>(document, "#med-note-content");
		this.cancelAddMedNote = requireElement<HTMLButtonElement>(document, "#cancel-add-medNote");
		this.deleteMedNote = requireElement<HTMLButtonElement>(document, "#delete-med-note");
		this.deleteMedNoteForm = requireElement<HTMLFormElement>(document, "#delete-med-note-form");
		this.deleteMedNoteNumber = requireElement<HTMLInputElement>(document, "#delete-med-note-number");
		this.cancelDeleteMedNote = requireElement<HTMLButtonElement>(document, "#cancel-delete-medNote");
		this.message = requireElement<HTMLElement>(document, "#message");

		this.catApi = catApi;
		this.selectedId = selectedId;
		this.refresh = refresh;
	}
	/**
	 * Registers event listeners for adding, deleting, and cancelling medical notes.
	 * Validates note numbers, submits requests to the service, and refreshes
	 * the cat's information after successful operations. Displays errors if needed.
	 *
	 * @returns {void} registers the event listeners
	 */
	public start(): void {
		this.addMedNote.addEventListener("click", (): void => {
			this.addMedNoteForm.hidden = false;
		});
		this.addMedNoteForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.selectedId();
			const content = this.medNoteContent.value;
			const genNote = await this.catApi.addNewMedNote(id, content);
			if (genNote.ok === false) {
				this.message.textContent = genNote.error;
				return;
			}
			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
			this.addMedNoteForm.reset();
			this.addMedNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelAddMedNote.addEventListener("click", (): void => {
			this.addMedNoteForm.reset();
			this.addMedNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.deleteMedNote.addEventListener("click", (): void => {
			this.deleteMedNoteForm.hidden = false;
		});
		this.deleteMedNoteForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.selectedId();
			const noteNum = Number(this.deleteMedNoteNumber.value);
			if (!Number.isInteger(noteNum) || noteNum <= 0) {
				this.message.textContent = "Note number to delete must be a whole number > 0";
				return;
			}
			const dGenNote = await this.catApi.deleteExisitingMedNote(id, noteNum);
			if (dGenNote.ok === false) {
				this.message.textContent = dGenNote.error;
				return;
			}
			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
			this.deleteMedNoteForm.reset();
			this.deleteMedNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelDeleteMedNote.addEventListener("click", (): void => {
			this.deleteMedNoteForm.reset();
			this.deleteMedNoteForm.hidden = true;
			this.message.textContent = "";
		});
	}
	/**
	 * Replaces the displayed medical notes with the selected cat's medical notes.
	 *
	 * @param {string[]} notes the medical notes to display
	 * @returns {void} updates the medical notes list
	 */
	public display(notes: string[]): void {
		this.catMedicalNotes.replaceChildren();
		for (const note of notes) {
			const li = this.catMedicalNotes.ownerDocument.createElement("li");
			li.textContent = note;
			this.catMedicalNotes.append(li);
		}
	}

	/**
	 * Resets and hides the medical note forms when the selected cat changes.
	 *
	 * @returns {void} clears unfinished medical note additions and deletions
	 */
	public resetForms(): void {
		this.addMedNoteForm.reset();
		this.addMedNoteForm.hidden = true;

		this.deleteMedNoteForm.reset();
		this.deleteMedNoteForm.hidden = true;
	}
}
