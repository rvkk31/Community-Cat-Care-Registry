class Notes {
    private notes: string[] = [];
    private noteNum: number = 1;

    public addNote(note: string): void {
        this.notes.unshift(this.formatNote(note));
        this.noteNum += 1;
    }
    public formatNote(note: string): string {
        const noteArr = note.split(".");
        return this.noteNum + ". " + noteArr.join("\n");
    }
    public getNotes(): string[] {
        return this.notes.slice();
    }
    public removeNote(num: number): void {
        const index = this.notes.findIndex((note: string) => note.startsWith(num + ". "));
        if (index === -1) {
            throw new Error("Note does not exist");
        }
        this.notes.splice(index, 1);
        const notesNoNum = getNotesWithoutNum(this.notes);
        this.notes = [];
        let i = notesNoNum.length;
        this.noteNum = i + 1;
        for (const note of notesNoNum) {
            this.notes.push(i + ". " + note);
            i -= 1;
        }
    }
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