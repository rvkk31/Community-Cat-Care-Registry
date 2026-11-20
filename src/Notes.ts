class Notes {
    private notes: string[] = [];
    private noteNum: number = 1;

    public addNote(note: string): void {
        this.notes.unshift(this.formatNote(note));
        this.noteNum += 1;
    }

    public formatNote(note: string): string {
        const noteArr = note.split(".");
        return this.noteNum + " " + noteArr.join("\n");
    }

    public getNotes(): string[] {
        return this.notes.slice();
    }

    public removeNote(num: number): void {
        if (num >= this.noteNum) {
            throw new Error("Note does not exist");
        }
        this.notes.splice(num - 1, 1);
    }
}

export class GeneralNotes extends Notes {

}

export class MedicalNotes extends Notes {

}