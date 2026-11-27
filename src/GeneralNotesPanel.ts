import { type FetchLike, addNewGenNote } from "./client/api";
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

    private fetchLike: FetchLike;
    private selectedId: () => string;
    private refresh: () => Promise<void>;
    private message: HTMLElement;

    public constructor(document: Document, fetchLike: FetchLike, selectedId: () => string, refresh: () => Promise<void>) {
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

        this.fetchLike = fetchLike;
        this.selectedId = selectedId;
        this.refresh = refresh;
    }

    public start(): void {
        this.addGenNote.addEventListener("click", (): void => {
            this.addGenNoteForm.hidden = false;
        });
        this.addGenNoteForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const id = this.selectedId()
            const content = this.genNoteContent.value;
            const genNote = await addNewGenNote(this.fetchLike, id, content);
            if (genNote.ok === false) {
                this.message.textContent = genNote.error;
                return;
            }
            await this.refresh();
            this.addGenNoteForm.reset();
            this.addGenNoteForm.hidden = true;
            this.message.textContent = "";
        });
        this.cancelAddGenNote.addEventListener("click", (): void => {
            this.addGenNoteForm.reset();
            this.addGenNoteForm.hidden = true;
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
}

