import { Result } from "@ubccpsc/210-toolkit";
import { CatApi } from "./client/api";
import { requireElement } from "./dom";

export class GeneralNotesPanel {
	private catGeneralNotes: HTMLUListElement;
	private addGenNote: HTMLButtonElement;
	private addGenNoteForm: HTMLFormElement;
	private genNoteContent: HTMLInputElement;
	private cancelAddGenNote: HTMLButtonElement;
	private deleteGenNote: HTMLButtonElement;
	private deleteGenNoteForm: HTMLFormElement;
	private deleteGenNoteNumber: HTMLInputElement;
	private cancelDeleteGenNote: HTMLButtonElement;

	private catApi: CatApi;
	private selectedId: () => string;
	private refresh: () => Promise<Result<void, string>>;
	private message: HTMLElement;

	public constructor(
		document: Document,
		catApi: CatApi,
		selectedId: () => string,
		refresh: () => Promise<Result<void, string>>,
	) {
		this.catGeneralNotes = requireElement<HTMLUListElement>(document, "#cat-general-notes");
		this.addGenNote = requireElement<HTMLButtonElement>(document, "#add-gen-note");
		this.addGenNoteForm = requireElement<HTMLFormElement>(document, "#add-gen-note-form");
		this.genNoteContent = requireElement<HTMLInputElement>(document, "#gen-note-content");
		this.cancelAddGenNote = requireElement<HTMLButtonElement>(document, "#cancel-add-genNote");
		this.deleteGenNote = requireElement<HTMLButtonElement>(document, "#delete-gen-note");
		this.deleteGenNoteForm = requireElement<HTMLFormElement>(document, "#delete-gen-note-form");
		this.deleteGenNoteNumber = requireElement<HTMLInputElement>(document, "#delete-gen-note-number");
		this.cancelDeleteGenNote = requireElement<HTMLButtonElement>(document, "#cancel-delete-genNote");
		this.message = requireElement<HTMLElement>(document, "#message");

		this.catApi = catApi;
		this.selectedId = selectedId;
		this.refresh = refresh;
	}

	public start(): void {
		this.addGenNote.addEventListener("click", (): void => {
			this.addGenNoteForm.hidden = false;
		});
		this.addGenNoteForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.selectedId();
			const content = this.genNoteContent.value;
			const genNote = await this.catApi.addNewGenNote(id, content);
			if (genNote.ok === false) {
				this.message.textContent = genNote.error;
				return;
			}
			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
			this.addGenNoteForm.reset();
			this.addGenNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelAddGenNote.addEventListener("click", (): void => {
			this.addGenNoteForm.reset();
			this.addGenNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.deleteGenNote.addEventListener("click", (): void => {
			this.deleteGenNoteForm.hidden = false;
		});
		this.deleteGenNoteForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.selectedId();
			const noteNum = Number(this.deleteGenNoteNumber.value);
			if (!Number.isInteger(noteNum) || noteNum <= 0) {
				this.message.textContent = "Note number to delete must be a whole number > 0";
				return;
			}
			const dGenNote = await this.catApi.deleteExisitingGenNote(id, noteNum);
			if (dGenNote.ok === false) {
				this.message.textContent = dGenNote.error;
				return;
			}
			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
			this.deleteGenNoteForm.reset();
			this.deleteGenNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelDeleteGenNote.addEventListener("click", (): void => {
			this.deleteGenNoteForm.reset();
			this.deleteGenNoteForm.hidden = true;
			this.message.textContent = "";
		});
	}
	public display(notes: string[]): void {
		this.catGeneralNotes.replaceChildren();
		for (const note of notes) {
			const li = this.catGeneralNotes.ownerDocument.createElement("li");
			li.textContent = note;
			this.catGeneralNotes.append(li);
		}
	}

	/**
	 * Resets and hides the general note forms when the selected cat changes.
	 *
	 * @returns {void} clears unfinished general note additions and deletions
	 */
	public resetForms(): void {
		this.addGenNoteForm.reset();
		this.addGenNoteForm.hidden = true;

		this.deleteGenNoteForm.reset();
		this.deleteGenNoteForm.hidden = true;
	}
}
