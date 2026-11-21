class Notes {
    private notes: string[] = [];
    private noteNum: number = 1;

    /**
    * Adds a new note to the beginning of the notes array.
    *
    * @param {string} note the note to add
    * @returns {void} adds the formatted note and increments the note number
    */
    public addNote(note: string): void {
        this.notes.unshift(this.formatNote(note));
        this.noteNum += 1;
    }
    /**
    * Formats a note by adding its number and replacing periods with newlines.
    *
    * @param {string} note the note to format
    * @returns {string} the formatted note
    */
    public formatNote(note: string): string {
        const noteArr = note.split(".");
        return this.noteNum + ". " + noteArr.join("\n");
    }
    /**
    * Gets all notes in newest-first order.
    *
    * @returns {string[]} a shallow copy of the notes array
    */
    public getNotes(): string[] {
        return this.notes.slice();
    }
    /**
    * Removes a note by its number and renumbers the remaining notes.
    *
    * @param {number} num the number of the note to remove
    * @returns {void} removes the note and updates the remaining note numbers
    * @throws {Error} if no note with the given number exists
    */
    public removeNote(num: number): string {
        const index = this.notes.findIndex((note: string) => note.startsWith(num + ". "));
        if (index === -1) {
            throw new Error("Note does not exist");
        }
        const removed = this.notes.splice(index, 1);
        const notesNoNum = getNotesWithoutNum(this.notes);
        this.notes = [];
        let i = notesNoNum.length;
        this.noteNum = i + 1;
        for (const note of notesNoNum) {
            this.notes.push(i + ". " + note);
            i -= 1;
        }
        return removed[0];
    }
    /**
    * Restores notes from saved data, renumbering them in newest-first order.
    *
    * @param {string[]} notes the saved notes to restore
    * @returns {void} replaces the existing notes and updates the next note number
    */
    public restoreNotes(notes: string[]): void {
        const copyNotes = notes.slice();
        const notesNoNum = getNotesWithoutNum(copyNotes);
        this.notes = [];
        let index = copyNotes.length;
        for (const note of notesNoNum) {
            this.notes.push(index + ". " + note);
            index -= 1;
        }
        this.noteNum = copyNotes.length + 1;
    }
}

export class GeneralNotes extends Notes {

}

export class MedicalNotes extends Notes {

}

/**
 * Removes the number from the notes array
 * 
 * @param savedNotes the notes array
 * @returns an array of strings without their numbering
 */
export function getNotesWithoutNum(savedNotes: string[]): string[] {
        const newNoteArr: string[] = [];
        for (const note of savedNotes.slice()) {
            const splitNoteArr = note.split("");
            const index = splitNoteArr.findIndex((char: string) => char === " ");
            const newSplitNoteArr = splitNoteArr.slice(index + 1);
            const newNote = newSplitNoteArr.join("");
            newNoteArr.push(newNote);
        }
        return newNoteArr;
    }  