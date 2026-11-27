import {
	type ArchivedCat,
	addACat,
	addNewGenNote,
	addNewMed,
	addNewMedNote,
	archiveCatById,
	type CatSummary,
	changeLoc,
	changeSts,
	deleteExisitingGenNote,
	deleteExisitingMedNote,
	type FetchLike,
	getACat,
	getArchivedCats,
	getAttentionCats,
	getCats,
	getCatsByMed,
	getGenNotes,
	getMedNotes,
} from "./client/api";
import { requireElement } from "./dom";
import { MedicationPanel } from "./MedicationPanel";
import { GeneralNotesPanel } from "./GeneralNotesPanel";
export class Dashboard {
	private cat: HTMLSelectElement;
	private addNewCat: HTMLButtonElement;
	private addNewCatForm: HTMLFormElement;
	private newCatName: HTMLInputElement;
	private newCatId: HTMLInputElement;
	private newCatLocation: HTMLInputElement;
	private cancelAddNewCat: HTMLButtonElement;
	private filter: HTMLSelectElement;
	private filterLocation: HTMLInputElement;
	private filterLocationForm: HTMLFormElement;
	private prescribedMed: HTMLInputElement;
	private filterByMedForm: HTMLFormElement;
	private applyFilter: HTMLButtonElement;
	private archivedCat: HTMLUListElement;
	private message: HTMLElement;
	private catDetails: HTMLElement;
	private catName: HTMLSpanElement;
	private catId: HTMLSpanElement;
	private catLocation: HTMLSpanElement;
	private changeLocation: HTMLButtonElement;
	private changeLocationForm: HTMLFormElement;
	private newLocation: HTMLInputElement;
	private cancelLocation: HTMLButtonElement;
	private catStatus: HTMLSpanElement;
	private changeStatus: HTMLButtonElement;
	private changeStatusForm: HTMLFormElement;
	private newStatus: HTMLInputElement;
	private cancelStatus: HTMLButtonElement;
	
    private medicationPanel: MedicationPanel;
    private generalNotesPanel: GeneralNotesPanel;
	
	private archiveCatButton: HTMLButtonElement;
	private archiveCatForm: HTMLFormElement;
	private archiveReason: HTMLInputElement;
	private cancelArchive: HTMLButtonElement;

	private fetchLike: FetchLike;

	public constructor(document: Document, fetchLike: FetchLike) {
		this.cat = requireElement<HTMLSelectElement>(document, "#cat");
		this.addNewCat = requireElement<HTMLButtonElement>(document, "#add-cat");
		this.addNewCatForm = requireElement<HTMLFormElement>(document, "#add-cat-form");
		this.newCatName = requireElement<HTMLInputElement>(document, "#new-cat-name");
		this.newCatId = requireElement<HTMLInputElement>(document, "#new-cat-id");
		this.newCatLocation = requireElement<HTMLInputElement>(document, "#new-cat-location");
		this.cancelAddNewCat = requireElement<HTMLButtonElement>(document, "#cancel-add-cat");
		this.filter = requireElement<HTMLSelectElement>(document, "#filter");
		this.archivedCat = requireElement<HTMLUListElement>(document, "#archived-cats");
		this.filterLocationForm = requireElement<HTMLFormElement>(document, "#location-filter");
		this.prescribedMed = requireElement<HTMLInputElement>(document, "#filter-by-med");
		this.filterLocation = requireElement<HTMLInputElement>(document, "#filter-location");
		this.filterByMedForm = requireElement<HTMLFormElement>(document, "#medicine-filter");
		this.applyFilter = requireElement<HTMLButtonElement>(document, "#apply-filter");
		this.message = requireElement<HTMLElement>(document, "#message");
		this.catDetails = requireElement<HTMLElement>(document, "#cat-details");
		this.catName = requireElement<HTMLSpanElement>(document, "#cat-name");
		this.catId = requireElement<HTMLSpanElement>(document, "#cat-id");
		this.catLocation = requireElement<HTMLSpanElement>(document, "#cat-location");
		this.changeLocation = requireElement<HTMLButtonElement>(document, "#change-location");
		this.changeLocationForm = requireElement<HTMLFormElement>(document, "#change-location-form");
		this.newLocation = requireElement<HTMLInputElement>(document, "#new-location");
		this.cancelLocation = requireElement<HTMLButtonElement>(document, "#cancel-location");
		this.catStatus = requireElement<HTMLSpanElement>(document, "#cat-status");
		this.changeStatus = requireElement<HTMLButtonElement>(document, "#change-status");
		this.changeStatusForm = requireElement<HTMLFormElement>(document, "#change-status-form");
		this.newStatus = requireElement<HTMLInputElement>(document, "#new-status");
		this.cancelStatus = requireElement<HTMLButtonElement>(document, "#cancel-status");

        this.medicationPanel = new MedicationPanel(document, fetchLike, () => this.cat.value, () => this.showCat());
		this.generalNotesPanel = new GeneralNotesPanel(document, fetchLike, () => this.cat.value, () => this.showCat());

		this.archiveCatButton = requireElement<HTMLButtonElement>(document, "#archive-cat");
		this.archiveCatForm = requireElement<HTMLFormElement>(document, "#archive-cat-form");
		this.archiveReason = requireElement<HTMLInputElement>(document, "#archive-reason");
		this.cancelArchive = requireElement<HTMLButtonElement>(document, "#cancel-archive");

		this.fetchLike = fetchLike;
	}

	/**
	 * Loads the cats into the picker and registers event listeners for
	 * selecting, adding, and updating cats, medications, and notes.
	 * Displays an error message if the initial request fails.
	 *
	 * @returns {Promise<void>} settles once the cat picker is populated
	 * and the event listeners are registered
	 */
	public async start(): Promise<void> {
		const cats = await getCats(this.fetchLike);
		if (cats.ok === false) {
			this.message.textContent = cats.error;
			return;
		}
		fillPicker(this.cat, cats.value);

		const archived = await getArchivedCats(this.fetchLike);
		if (archived.ok === false) {
			this.message.textContent = archived.error;
		} else {
			fillArchivedCats(this.archivedCat, archived.value);
		}
		this.cat.addEventListener("change", async (): Promise<void> => {
			await this.showCat();
		});

		/** Change the cats location */
		this.changeLocation.addEventListener("click", (): void => {
			this.changeLocationForm.hidden = false;
		});
		this.changeLocationForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.cat.value;
			const newLoc = this.newLocation.value;
			const location = await changeLoc(this.fetchLike, id, newLoc);
			if (location.ok === false) {
				this.message.textContent = location.error;
				return;
			}
			this.catLocation.textContent = newLoc;
			this.changeLocationForm.hidden = true;
			this.newLocation.value = "";
			this.message.textContent = "";
		});
		this.cancelLocation.addEventListener("click", (): void => {
			this.changeLocationForm.reset();
			this.changeLocationForm.hidden = true;
			this.message.textContent = "";
		});

		/** Change the cats health status */
		this.changeStatus.addEventListener("click", (): void => {
			this.changeStatusForm.hidden = false;
		});
		this.changeStatusForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.cat.value;
			const newSts = this.newStatus.value;
			const status = await changeSts(this.fetchLike, id, newSts);
			if (status.ok === false) {
				this.message.textContent = status.error;
				return;
			}
			this.catStatus.textContent = newSts;
			this.changeStatusForm.hidden = true;
			this.newStatus.value = "";
			this.message.textContent = "";
		});
		this.cancelStatus.addEventListener("click", (): void => {
			this.changeStatusForm.reset();
			this.changeStatusForm.hidden = true;
			this.message.textContent = "";
		});

		/** Add a new med to a cat */
		this.medicationPanel.start();

		/** Add a general note to a cat */
		// !!!

		/** Add a medical note to a cat */
		this.addMedNote.addEventListener("click", (): void => {
			this.addMedNoteForm.hidden = false;
		});
		this.addMedNoteForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.cat.value;
			const content = this.medNoteContent.value;
			const medNote = await addNewMedNote(this.fetchLike, id, content);
			if (medNote.ok === false) {
				this.message.textContent = medNote.error;
				return;
			}
			await this.showCat();
			this.addMedNoteForm.reset();
			this.addMedNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelAddMedNote.addEventListener("click", (): void => {
			this.addMedNoteForm.reset();
			this.addMedNoteForm.hidden = true;
			this.message.textContent = "";
		});

		/** Delete a general note for a cat */
		this.deleteGenNote.addEventListener("click", (): void => {
			this.deleteGenNoteForm.hidden = false;
		});
		this.deleteGenNoteForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.cat.value;
			const noteNum = Number(this.deleteGenNoteNumber.value);
			if (!Number.isInteger(noteNum) || noteNum <= 0) {
				this.message.textContent = "Note number to delete must be a whole number > 0";
				return;
			}
			const dGenNote = await deleteExisitingGenNote(this.fetchLike, id, noteNum);
			if (dGenNote.ok === false) {
				this.message.textContent = dGenNote.error;
				return;
			}
			await this.showCat();
			this.deleteGenNoteForm.reset();
			this.deleteGenNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelDeleteGenNote.addEventListener("click", (): void => {
			this.deleteGenNoteForm.reset();
			this.deleteGenNoteForm.hidden = true;
			this.message.textContent = "";
		});

		/** Delete a medical note for a cat */
		this.deleteMedNote.addEventListener("click", (): void => {
			this.deleteMedNoteForm.hidden = false;
		});
		this.deleteMedNoteForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.cat.value;
			const noteNum = Number(this.deleteMedNoteNumber.value);
			if (!Number.isInteger(noteNum) || noteNum <= 0) {
				this.message.textContent = "Note number to delete must be a whole number > 0";
				return;
			}
			const dMedNote = await deleteExisitingMedNote(this.fetchLike, id, noteNum);
			if (dMedNote.ok === false) {
				this.message.textContent = dMedNote.error;
				return;
			}
			await this.showCat();
			this.deleteMedNoteForm.reset();
			this.deleteMedNoteForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelDeleteMedNote.addEventListener("click", (): void => {
			this.deleteMedNoteForm.reset();
			this.deleteMedNoteForm.hidden = true;
			this.message.textContent = "";
		});

		this.addCat();

		this.filter.addEventListener("change", (): void => {
			this.filterLocationForm.hidden = this.filter.value !== "need-attention";
			this.filterByMedForm.hidden = this.filter.value !== "prescribed-med";
		});

		this.applyFilter.addEventListener("click", async (): Promise<void> => {
			let result;
			if (this.filter.value === "all") {
				result = await getCats(this.fetchLike);
			} else if (this.filter.value === "need-attention") {
				const location = this.filterLocation.value;
				result = await getAttentionCats(this.fetchLike, location);
			} else if (this.filter.value === "prescribed-med") {
				const medName = this.prescribedMed.value;
				result = await getCatsByMed(this.fetchLike, medName);
			} else {
				return;
			}
			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}
			this.catDetails.hidden = true;
			fillPicker(this.cat, result.value);

			this.filter.value = "all";
			this.filterLocationForm.reset();
			this.filterByMedForm.reset();

			this.filterLocationForm.hidden = true;
			this.filterByMedForm.hidden = true;

			this.message.textContent = "";
		});

		/** Archive a cat */
		this.archiveCatButton.addEventListener("click", (): void => {
			this.archiveCatForm.hidden = false;
		});

		this.archiveCatForm.addEventListener("submit", async (event) => {
			event.preventDefault();

			const id = this.cat.value;
			const reason = this.archiveReason.value;

			const result = await archiveCatById(this.fetchLike, id, reason);

			if (result.ok === false) {
				this.message.textContent = result.error;
				return;
			}

			// Refresh active cats
			const updatedCats = await getCats(this.fetchLike);
			if (updatedCats.ok === false) {
				this.message.textContent = updatedCats.error;
				return;
			}

			fillPicker(this.cat, updatedCats.value);

			// Refresh archived cats
			const archivedCats = await getArchivedCats(this.fetchLike);
			if (archivedCats.ok === false) {
				this.message.textContent = archivedCats.error;
				return;
			}

			fillArchivedCats(this.archivedCat, archivedCats.value);

			this.catDetails.hidden = true;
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
	 * Fetches and displays the selected cat's details, medications,
	 * general notes, and medical notes. Hides the details if no cat is
	 * selected and displays an error message if a request fails.
	 *
	 * @returns {Promise<void>} settles once the cat's information is displayed
	 * or an error is encountered
	 */
	public async showCat(): Promise<void> {
		const id = this.cat.value;
		if (id === "") {
			this.catDetails.hidden = true;
			return;
		}
		const cat = await getACat(this.fetchLike, id);
		if (cat.ok === false) {
			this.message.textContent = cat.error;
			return;
		}
		const genNotes = await getGenNotes(this.fetchLike, id);
		if (genNotes.ok === false) {
			this.message.textContent = genNotes.error;
			return;
		}
		const medNotes = await getMedNotes(this.fetchLike, id);
		if (medNotes.ok === false) {
			this.message.textContent = medNotes.error;
			return;
		}
		this.catName.textContent = cat.value.name;
		this.catId.textContent = cat.value.id;
		this.catLocation.textContent = cat.value.location;
		this.catStatus.textContent = cat.value.healthStatus;

		/** The cats medications */
        this.medicationPanel.display(cat.value.medications);
		

		/** The cats general notes */
		this.generalNotesPanel.display(genNotes.value);

		/** The cats medical notes */
		this.catMedicalNotes.replaceChildren();
		for (const note of medNotes.value) {
			const li = this.catMedicalNotes.ownerDocument.createElement("li");
			li.textContent = note;
			this.catMedicalNotes.append(li);
		}
		this.catDetails.hidden = false;
	}
	/**
	 * Registers event listeners for adding a new cat and cancelling the operation.
	 * On successful submission, refreshes the cat picker and displays the new cat.
	 * Displays an error message if adding the cat fails.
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

			const cats = await getCats(this.fetchLike);
			if (cats.ok === false) {
				this.message.textContent = cats.error;
				return;
			}
			fillPicker(this.cat, cats.value);
			this.cat.value = id;
			await this.showCat();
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

/**
 * Replaces the picker's options with one per station, in stationOptions' order. Provided, as
 * the worked example of building elements in README.md T2.
 *
 * @param {HTMLSelectElement} picker the station picker
 * @param {StationSummary[]} stations the stations
 * @returns {void}
 */
export function fillPicker(picker: HTMLSelectElement, catSummaries: CatSummary[]): void {
	picker.replaceChildren();

	const placeholder = picker.ownerDocument.createElement("option");
	placeholder.value = "";
	placeholder.textContent = "-- Select a cat --";
	picker.appendChild(placeholder);

	for (const cat of catSummaries) {
		const element = picker.ownerDocument.createElement("option");
		element.value = cat.id;
		element.textContent = cat.name;
		picker.appendChild(element);
	}
}

/**
 * Replaces the archived cats list with archived cats and their reasons.
 *
 * @param {HTMLUListElement} list the archived cats list
 * @param {ArchivedCat[]} cats the archived cats to display
 * @returns {void} updates the list
 */
export function fillArchivedCats(list: HTMLUListElement, cats: ArchivedCat[]): void {
	list.replaceChildren();

	for (const entry of cats) {
		const li = list.ownerDocument.createElement("li");

		li.textContent = entry.cat.name + " (" + entry.cat.id + ") - Reason: " + entry.reason;

		list.append(li);
	}
}
 
// export class Dashboard {
// 	private cat: HTMLSelectElement;
// 	private addNewCat: HTMLButtonElement;
// 	private addNewCatForm: HTMLFormElement;
// 	private newCatName: HTMLInputElement;
// 	private newCatId: HTMLInputElement;
// 	private newCatLocation: HTMLInputElement;
// 	private cancelAddNewCat: HTMLButtonElement;
// 	private filter: HTMLSelectElement;
// 	private filterLocation: HTMLInputElement;
// 	private filterLocationForm: HTMLFormElement;
// 	private prescribedMed: HTMLInputElement;
// 	private filterByMedForm: HTMLFormElement;
// 	private applyFilter: HTMLButtonElement;
// 	private archivedCat: HTMLUListElement;
// 	private message: HTMLElement;
// 	private catDetails: HTMLElement;
// 	private catName: HTMLSpanElement;
// 	private catId: HTMLSpanElement;
// 	private catLocation: HTMLSpanElement;
// 	private changeLocation: HTMLButtonElement;
// 	private changeLocationForm: HTMLFormElement;
// 	private newLocation: HTMLInputElement;
// 	private cancelLocation: HTMLButtonElement;
// 	private catStatus: HTMLSpanElement;
// 	private changeStatus: HTMLButtonElement;
// 	private changeStatusForm: HTMLFormElement;
// 	private newStatus: HTMLInputElement;
// 	private cancelStatus: HTMLButtonElement;
// 	private catMedications: HTMLUListElement;
// 	private addMed: HTMLButtonElement;
// 	private addMedForm: HTMLFormElement;
// 	private newMedName: HTMLInputElement;
// 	private newMedDosage: HTMLInputElement;
// 	private newMedInstructions: HTMLInputElement;
// 	private cancelAddMed: HTMLButtonElement;
// 	private catGeneralNotes: HTMLUListElement;
// 	private catMedicalNotes: HTMLUListElement;
// 	private addGenNote: HTMLButtonElement;
// 	private addGenNoteForm: HTMLFormElement;
// 	private genNoteContent: HTMLInputElement;
// 	private cancelAddGenNote: HTMLButtonElement;
// 	private addMedNote: HTMLButtonElement;
// 	private addMedNoteForm: HTMLFormElement;
// 	private medNoteContent: HTMLInputElement;
// 	private cancelAddMedNote: HTMLButtonElement;
// 	private deleteGenNote: HTMLButtonElement;
// 	private deleteGenNoteForm: HTMLFormElement;
// 	private deleteGenNoteNumber: HTMLInputElement;
// 	private cancelDeleteGenNote: HTMLButtonElement;
// 	private deleteMedNote: HTMLButtonElement;
// 	private deleteMedNoteForm: HTMLFormElement;
// 	private deleteMedNoteNumber: HTMLInputElement;
// 	private cancelDeleteMedNote: HTMLButtonElement;
// 	private archiveCatButton: HTMLButtonElement;
// 	private archiveCatForm: HTMLFormElement;
// 	private archiveReason: HTMLInputElement;
// 	private cancelArchive: HTMLButtonElement;

// 	private fetchLike: FetchLike;

// 	public constructor(document: Document, fetchLike: FetchLike) {
// 		this.cat = requireElement<HTMLSelectElement>(document, "#cat");
// 		this.addNewCat = requireElement<HTMLButtonElement>(document, "#add-cat");
// 		this.addNewCatForm = requireElement<HTMLFormElement>(document, "#add-cat-form");
// 		this.newCatName = requireElement<HTMLInputElement>(document, "#new-cat-name");
// 		this.newCatId = requireElement<HTMLInputElement>(document, "#new-cat-id");
// 		this.newCatLocation = requireElement<HTMLInputElement>(document, "#new-cat-location");
// 		this.cancelAddNewCat = requireElement<HTMLButtonElement>(document, "#cancel-add-cat");
// 		this.filter = requireElement<HTMLSelectElement>(document, "#filter");
// 		this.archivedCat = requireElement<HTMLUListElement>(document, "#archived-cats");
// 		this.filterLocationForm = requireElement<HTMLFormElement>(document, "#location-filter");
// 		this.prescribedMed = requireElement<HTMLInputElement>(document, "#filter-by-med");
// 		this.filterLocation = requireElement<HTMLInputElement>(document, "#filter-location");
// 		this.filterByMedForm = requireElement<HTMLFormElement>(document, "#medicine-filter");
// 		this.applyFilter = requireElement<HTMLButtonElement>(document, "#apply-filter");
// 		this.message = requireElement<HTMLElement>(document, "#message");
// 		this.catDetails = requireElement<HTMLElement>(document, "#cat-details");
// 		this.catName = requireElement<HTMLSpanElement>(document, "#cat-name");
// 		this.catId = requireElement<HTMLSpanElement>(document, "#cat-id");
// 		this.catLocation = requireElement<HTMLSpanElement>(document, "#cat-location");
// 		this.changeLocation = requireElement<HTMLButtonElement>(document, "#change-location");
// 		this.changeLocationForm = requireElement<HTMLFormElement>(document, "#change-location-form");
// 		this.newLocation = requireElement<HTMLInputElement>(document, "#new-location");
// 		this.cancelLocation = requireElement<HTMLButtonElement>(document, "#cancel-location");
// 		this.catStatus = requireElement<HTMLSpanElement>(document, "#cat-status");
// 		this.changeStatus = requireElement<HTMLButtonElement>(document, "#change-status");
// 		this.changeStatusForm = requireElement<HTMLFormElement>(document, "#change-status-form");
// 		this.newStatus = requireElement<HTMLInputElement>(document, "#new-status");
// 		this.cancelStatus = requireElement<HTMLButtonElement>(document, "#cancel-status");
// 		this.catMedications = requireElement<HTMLUListElement>(document, "#cat-medications");
// 		this.addMed = requireElement<HTMLButtonElement>(document, "#add-med");
// 		this.addMedForm = requireElement<HTMLFormElement>(document, "#add-new-med");
// 		this.newMedName = requireElement<HTMLInputElement>(document, "#med-name");
// 		this.newMedDosage = requireElement<HTMLInputElement>(document, "#dosage");
// 		this.newMedInstructions = requireElement<HTMLInputElement>(document, "#instructions");
// 		this.cancelAddMed = requireElement<HTMLButtonElement>(document, "#cancel-add-med");
// 		this.catGeneralNotes = requireElement<HTMLUListElement>(document, "#cat-general-notes");
// 		this.catMedicalNotes = requireElement<HTMLUListElement>(document, "#cat-medical-notes");
// 		this.addGenNote = requireElement<HTMLButtonElement>(document, "#add-gen-note");
// 		this.addGenNoteForm = requireElement<HTMLFormElement>(document, "#add-gen-note-form");
// 		this.genNoteContent = requireElement<HTMLInputElement>(document, "#gen-note-content");
// 		this.cancelAddGenNote = requireElement<HTMLButtonElement>(document, "#cancel-add-genNote");
// 		this.addMedNote = requireElement<HTMLButtonElement>(document, "#add-med-note");
// 		this.addMedNoteForm = requireElement<HTMLFormElement>(document, "#add-med-note-form");
// 		this.medNoteContent = requireElement<HTMLInputElement>(document, "#med-note-content");
// 		this.cancelAddMedNote = requireElement<HTMLButtonElement>(document, "#cancel-add-medNote");
// 		this.deleteGenNote = requireElement<HTMLButtonElement>(document, "#delete-gen-note");
// 		this.deleteGenNoteForm = requireElement<HTMLFormElement>(document, "#delete-gen-note-form");
// 		this.deleteGenNoteNumber = requireElement<HTMLInputElement>(document, "#delete-gen-note-number");
// 		this.cancelDeleteGenNote = requireElement<HTMLButtonElement>(document, "#cancel-delete-genNote");
// 		this.deleteMedNote = requireElement<HTMLButtonElement>(document, "#delete-med-note");
// 		this.deleteMedNoteForm = requireElement<HTMLFormElement>(document, "#delete-med-note-form");
// 		this.deleteMedNoteNumber = requireElement<HTMLInputElement>(document, "#delete-med-note-number");
// 		this.cancelDeleteMedNote = requireElement<HTMLButtonElement>(document, "#cancel-delete-medNote");
// 		this.archiveCatButton = requireElement<HTMLButtonElement>(document, "#archive-cat");
// 		this.archiveCatForm = requireElement<HTMLFormElement>(document, "#archive-cat-form");
// 		this.archiveReason = requireElement<HTMLInputElement>(document, "#archive-reason");
// 		this.cancelArchive = requireElement<HTMLButtonElement>(document, "#cancel-archive");

// 		this.fetchLike = fetchLike;
// 	}

// 	/**
// 	 * Loads the cats into the picker and registers event listeners for
// 	 * selecting, adding, and updating cats, medications, and notes.
// 	 * Displays an error message if the initial request fails.
// 	 *
// 	 * @returns {Promise<void>} settles once the cat picker is populated
// 	 * and the event listeners are registered
// 	 */
// 	public async start(): Promise<void> {
// 		const cats = await getCats(this.fetchLike);
// 		if (cats.ok === false) {
// 			this.message.textContent = cats.error;
// 			return;
// 		}
// 		fillPicker(this.cat, cats.value);

// 		const archived = await getArchivedCats(this.fetchLike);
// 		if (archived.ok === false) {
// 			this.message.textContent = archived.error;
// 		} else {
// 			fillArchivedCats(this.archivedCat, archived.value);
// 		}
// 		this.cat.addEventListener("change", async (): Promise<void> => {
// 			await this.showCat();
// 		});

// 		/** Change the cats location */
// 		this.changeLocation.addEventListener("click", (): void => {
// 			this.changeLocationForm.hidden = false;
// 		});
// 		this.changeLocationForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const id = this.cat.value;
// 			const newLoc = this.newLocation.value;
// 			const location = await changeLoc(this.fetchLike, id, newLoc);
// 			if (location.ok === false) {
// 				this.message.textContent = location.error;
// 				return;
// 			}
// 			this.catLocation.textContent = newLoc;
// 			this.changeLocationForm.hidden = true;
// 			this.newLocation.value = "";
// 			this.message.textContent = "";
// 		});
// 		this.cancelLocation.addEventListener("click", (): void => {
// 			this.changeLocationForm.reset();
// 			this.changeLocationForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		/** Change the cats health status */
// 		this.changeStatus.addEventListener("click", (): void => {
// 			this.changeStatusForm.hidden = false;
// 		});
// 		this.changeStatusForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const id = this.cat.value;
// 			const newSts = this.newStatus.value;
// 			const status = await changeSts(this.fetchLike, id, newSts);
// 			if (status.ok === false) {
// 				this.message.textContent = status.error;
// 				return;
// 			}
// 			this.catStatus.textContent = newSts;
// 			this.changeStatusForm.hidden = true;
// 			this.newStatus.value = "";
// 			this.message.textContent = "";
// 		});
// 		this.cancelStatus.addEventListener("click", (): void => {
// 			this.changeStatusForm.reset();
// 			this.changeStatusForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		/** Add a new med to a cat */
// 		this.addMed.addEventListener("click", (): void => {
// 			this.addMedForm.hidden = false;
// 		});
// 		this.addMedForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const id = this.cat.value;
// 			const medName = this.newMedName.value;
// 			const dosage = Number(this.newMedDosage.value);
// 			if (!Number.isInteger(dosage) || dosage <= 0) {
// 				this.message.textContent = "Dosage must be a positive whole number";
// 				return;
// 			}
// 			const instructions = this.newMedInstructions.value;
// 			const newMed = await addNewMed(this.fetchLike, id, medName, dosage, instructions);
// 			if (newMed.ok === false) {
// 				this.message.textContent = newMed.error;
// 				return;
// 			}
// 			await this.showCat();
// 			this.addMedForm.reset();
// 			this.addMedForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 		this.cancelAddMed.addEventListener("click", (): void => {
// 			this.addMedForm.reset();
// 			this.addMedForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		/** Add a general note to a cat */
// 		this.addGenNote.addEventListener("click", (): void => {
// 			this.addGenNoteForm.hidden = false;
// 		});
// 		this.addGenNoteForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const id = this.cat.value;
// 			const content = this.genNoteContent.value;
// 			const genNote = await addNewGenNote(this.fetchLike, id, content);
// 			if (genNote.ok === false) {
// 				this.message.textContent = genNote.error;
// 				return;
// 			}
// 			await this.showCat();
// 			this.addGenNoteForm.reset();
// 			this.addGenNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 		this.cancelAddGenNote.addEventListener("click", (): void => {
// 			this.addGenNoteForm.reset();
// 			this.addGenNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		/** Add a medical note to a cat */
// 		this.addMedNote.addEventListener("click", (): void => {
// 			this.addMedNoteForm.hidden = false;
// 		});
// 		this.addMedNoteForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const id = this.cat.value;
// 			const content = this.medNoteContent.value;
// 			const medNote = await addNewMedNote(this.fetchLike, id, content);
// 			if (medNote.ok === false) {
// 				this.message.textContent = medNote.error;
// 				return;
// 			}
// 			await this.showCat();
// 			this.addMedNoteForm.reset();
// 			this.addMedNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 		this.cancelAddMedNote.addEventListener("click", (): void => {
// 			this.addMedNoteForm.reset();
// 			this.addMedNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		/** Delete a general note for a cat */
// 		this.deleteGenNote.addEventListener("click", (): void => {
// 			this.deleteGenNoteForm.hidden = false;
// 		});
// 		this.deleteGenNoteForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const id = this.cat.value;
// 			const noteNum = Number(this.deleteGenNoteNumber.value);
// 			if (!Number.isInteger(noteNum) || noteNum <= 0) {
// 				this.message.textContent = "Note number to delete must be a whole number > 0";
// 				return;
// 			}
// 			const dGenNote = await deleteExisitingGenNote(this.fetchLike, id, noteNum);
// 			if (dGenNote.ok === false) {
// 				this.message.textContent = dGenNote.error;
// 				return;
// 			}
// 			await this.showCat();
// 			this.deleteGenNoteForm.reset();
// 			this.deleteGenNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 		this.cancelDeleteGenNote.addEventListener("click", (): void => {
// 			this.deleteGenNoteForm.reset();
// 			this.deleteGenNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		/** Delete a medical note for a cat */
// 		this.deleteMedNote.addEventListener("click", (): void => {
// 			this.deleteMedNoteForm.hidden = false;
// 		});
// 		this.deleteMedNoteForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const id = this.cat.value;
// 			const noteNum = Number(this.deleteMedNoteNumber.value);
// 			if (!Number.isInteger(noteNum) || noteNum <= 0) {
// 				this.message.textContent = "Note number to delete must be a whole number > 0";
// 				return;
// 			}
// 			const dMedNote = await deleteExisitingMedNote(this.fetchLike, id, noteNum);
// 			if (dMedNote.ok === false) {
// 				this.message.textContent = dMedNote.error;
// 				return;
// 			}
// 			await this.showCat();
// 			this.deleteMedNoteForm.reset();
// 			this.deleteMedNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 		this.cancelDeleteMedNote.addEventListener("click", (): void => {
// 			this.deleteMedNoteForm.reset();
// 			this.deleteMedNoteForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		this.addCat();

// 		this.filter.addEventListener("change", (): void => {
// 			this.filterLocationForm.hidden = this.filter.value !== "need-attention";
// 			this.filterByMedForm.hidden = this.filter.value !== "prescribed-med";
// 		});

// 		this.applyFilter.addEventListener("click", async (): Promise<void> => {
// 			let result;
// 			if (this.filter.value === "all") {
// 				result = await getCats(this.fetchLike);
// 			} else if (this.filter.value === "need-attention") {
// 				const location = this.filterLocation.value;
// 				result = await getAttentionCats(this.fetchLike, location);
// 			} else if (this.filter.value === "prescribed-med") {
// 				const medName = this.prescribedMed.value;
// 				result = await getCatsByMed(this.fetchLike, medName);
// 			} else {
// 				return;
// 			}
// 			if (result.ok === false) {
// 				this.message.textContent = result.error;
// 				return;
// 			}
// 			this.catDetails.hidden = true;
// 			fillPicker(this.cat, result.value);

// 			this.filter.value = "all";
// 			this.filterLocationForm.reset();
// 			this.filterByMedForm.reset();

// 			this.filterLocationForm.hidden = true;
// 			this.filterByMedForm.hidden = true;

// 			this.message.textContent = "";
// 		});

// 		/** Archive a cat */
// 		this.archiveCatButton.addEventListener("click", (): void => {
// 			this.archiveCatForm.hidden = false;
// 		});

// 		this.archiveCatForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();

// 			const id = this.cat.value;
// 			const reason = this.archiveReason.value;

// 			const result = await archiveCatById(this.fetchLike, id, reason);

// 			if (result.ok === false) {
// 				this.message.textContent = result.error;
// 				return;
// 			}

// 			// Refresh active cats
// 			const updatedCats = await getCats(this.fetchLike);
// 			if (updatedCats.ok === false) {
// 				this.message.textContent = updatedCats.error;
// 				return;
// 			}

// 			fillPicker(this.cat, updatedCats.value);

// 			// Refresh archived cats
// 			const archivedCats = await getArchivedCats(this.fetchLike);
// 			if (archivedCats.ok === false) {
// 				this.message.textContent = archivedCats.error;
// 				return;
// 			}

// 			fillArchivedCats(this.archivedCat, archivedCats.value);

// 			this.catDetails.hidden = true;
// 			this.archiveCatForm.reset();
// 			this.archiveCatForm.hidden = true;
// 			this.message.textContent = "";
// 		});

// 		this.cancelArchive.addEventListener("click", (): void => {
// 			this.archiveCatForm.reset();
// 			this.archiveCatForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 	}
// 	/**
// 	 * Fetches and displays the selected cat's details, medications,
// 	 * general notes, and medical notes. Hides the details if no cat is
// 	 * selected and displays an error message if a request fails.
// 	 *
// 	 * @returns {Promise<void>} settles once the cat's information is displayed
// 	 * or an error is encountered
// 	 */
// 	public async showCat(): Promise<void> {
// 		const id = this.cat.value;
// 		if (id === "") {
// 			this.catDetails.hidden = true;
// 			return;
// 		}
// 		const cat = await getACat(this.fetchLike, id);
// 		if (cat.ok === false) {
// 			this.message.textContent = cat.error;
// 			return;
// 		}
// 		const genNotes = await getGenNotes(this.fetchLike, id);
// 		if (genNotes.ok === false) {
// 			this.message.textContent = genNotes.error;
// 			return;
// 		}
// 		const medNotes = await getMedNotes(this.fetchLike, id);
// 		if (medNotes.ok === false) {
// 			this.message.textContent = medNotes.error;
// 			return;
// 		}
// 		this.catName.textContent = cat.value.name;
// 		this.catId.textContent = cat.value.id;
// 		this.catLocation.textContent = cat.value.location;
// 		this.catStatus.textContent = cat.value.healthStatus;

// 		/** The cats medications */
// 		this.catMedications.replaceChildren();
// 		for (const med of cat.value.medications) {
// 			const li = this.catMedications.ownerDocument.createElement("li");
// 			li.textContent = med.name + " taken " + med.dosage + " times." + " Instructions: " + med.instructions;
// 			this.catMedications.append(li);
// 		}

// 		/** The cats general notes */
// 		this.catGeneralNotes.replaceChildren();
// 		for (const note of genNotes.value) {
// 			const li = this.catGeneralNotes.ownerDocument.createElement("li");
// 			li.textContent = note;
// 			this.catGeneralNotes.append(li);
// 		}

// 		/** The cats medical notes */
// 		this.catMedicalNotes.replaceChildren();
// 		for (const note of medNotes.value) {
// 			const li = this.catMedicalNotes.ownerDocument.createElement("li");
// 			li.textContent = note;
// 			this.catMedicalNotes.append(li);
// 		}
// 		this.catDetails.hidden = false;
// 	}
// 	/**
// 	 * Registers event listeners for adding a new cat and cancelling the operation.
// 	 * On successful submission, refreshes the cat picker and displays the new cat.
// 	 * Displays an error message if adding the cat fails.
// 	 *
// 	 * @returns {void} registers the event listeners
// 	 */
// 	public addCat(): void {
// 		this.addNewCat.addEventListener("click", (): void => {
// 			this.addNewCatForm.hidden = false;
// 		});
// 		this.addNewCatForm.addEventListener("submit", async (event) => {
// 			event.preventDefault();
// 			const name = this.newCatName.value;
// 			const id = this.newCatId.value;
// 			const location = this.newCatLocation.value;
// 			const newCat = await addACat(this.fetchLike, id, name, location);
// 			if (newCat.ok === false) {
// 				this.message.textContent = newCat.error;
// 				return;
// 			}

// 			const cats = await getCats(this.fetchLike);
// 			if (cats.ok === false) {
// 				this.message.textContent = cats.error;
// 				return;
// 			}
// 			fillPicker(this.cat, cats.value);
// 			this.cat.value = id;
// 			await this.showCat();
// 			this.addNewCatForm.reset();
// 			this.addNewCatForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 		this.cancelAddNewCat.addEventListener("click", (): void => {
// 			this.addNewCatForm.reset();
// 			this.addNewCatForm.hidden = true;
// 			this.message.textContent = "";
// 		});
// 	}
// }

// /**
//  * Replaces the picker's options with one per station, in stationOptions' order. Provided, as
//  * the worked example of building elements in README.md T2.
//  *
//  * @param {HTMLSelectElement} picker the station picker
//  * @param {StationSummary[]} stations the stations
//  * @returns {void}
//  */
// export function fillPicker(picker: HTMLSelectElement, catSummaries: CatSummary[]): void {
// 	picker.replaceChildren();

// 	const placeholder = picker.ownerDocument.createElement("option");
// 	placeholder.value = "";
// 	placeholder.textContent = "-- Select a cat --";
// 	picker.appendChild(placeholder);

// 	for (const cat of catSummaries) {
// 		const element = picker.ownerDocument.createElement("option");
// 		element.value = cat.id;
// 		element.textContent = cat.name;
// 		picker.appendChild(element);
// 	}
// }

// /**
//  * Replaces the archived cats list with archived cats and their reasons.
//  *
//  * @param {HTMLUListElement} list the archived cats list
//  * @param {ArchivedCat[]} cats the archived cats to display
//  * @returns {void} updates the list
//  */
// export function fillArchivedCats(list: HTMLUListElement, cats: ArchivedCat[]): void {
// 	list.replaceChildren();

// 	for (const entry of cats) {
// 		const li = list.ownerDocument.createElement("li");

// 		li.textContent = entry.cat.name + " (" + entry.cat.id + ") - Reason: " + entry.reason;

// 		list.append(li);
// 	}
// }
 