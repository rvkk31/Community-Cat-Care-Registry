import { Result } from "@ubccpsc/210-toolkit";
import { ArchiveCatPanel } from "./ArchiveCatPanel";
import { type ArchivedCat, CatApi, type CatSummary, type FetchLike } from "./client/api";
import { requireElement } from "./dom";
import { FilterPanel } from "./FilterPanel";
import { GeneralNotesPanel } from "./GeneralNotesPanel";
import { MedicalNotesPanel } from "./MedicalNotesPanel";
import { MedicationPanel } from "./MedicationPanel";
import { NewCatPanel } from "./NewCatPanel";

export class Dashboard {
	private cat: HTMLSelectElement;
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
	private medicalNotesPanel: MedicalNotesPanel;
	private newCatPanel: NewCatPanel;
	private archiveCatPanel: ArchiveCatPanel;
	private filterPanel: FilterPanel;
	private catApi: CatApi;

	/**
	 * Initializes the Dashboard's HTML elements, API access, and component panels.
	 * Connects the panels to Dashboard through callbacks.
	 *
	 * @param {Document} document the HTML document
	 * @param {FetchLike} fetchLike the function to send requests with
	 */
	public constructor(document: Document, catApi: CatApi) {
		this.cat = requireElement<HTMLSelectElement>(document, "#cat");
		this.archivedCat = requireElement<HTMLUListElement>(document, "#archived-cats");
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
		this.catApi = catApi;
		this.medicationPanel = new MedicationPanel(
			document,
			this.catApi,
			() => this.cat.value,
			() => this.showCat(),
		);
		this.generalNotesPanel = new GeneralNotesPanel(
			document,
			this.catApi,
			() => this.cat.value,
			() => this.showCat(),
		);
		this.medicalNotesPanel = new MedicalNotesPanel(
			document,
			this.catApi,
			() => this.cat.value,
			() => this.showCat(),
		);
		this.newCatPanel = new NewCatPanel(
			document,
			this.catApi,
			() => this.showCat(),
			() => {
				this.catDetails.hidden = true;
			},
			async (id: string): Promise<Result<void, string>> => {
				const cats = await this.catApi.getCats();
				if (cats.ok === false) {
					this.message.textContent = cats.error;
					return { ok: false, error: cats.error };
				}

				fillPicker(this.cat, cats.value);
				this.cat.value = id;
				return { ok: true, value: undefined };
			},
		);
		this.archiveCatPanel = new ArchiveCatPanel(
			document,
			this.catApi,
			() => this.cat.value,
			() => this.showCat(),
			async (): Promise<Result<void, string>> => {
				const updatedCats = await this.catApi.getCats();
				if (updatedCats.ok === false) {
					this.message.textContent = updatedCats.error;
					return { ok: false, error: updatedCats.error };
				}
				fillPicker(this.cat, updatedCats.value);
				return { ok: true, value: undefined };
			},
			async (): Promise<Result<void, string>> => {
				const archivedCats = await this.catApi.getArchivedCats();
				if (archivedCats.ok === false) {
					this.message.textContent = archivedCats.error;
					return { ok: false, error: archivedCats.error };
				}
				fillArchivedCats(this.archivedCat, archivedCats.value);
				return { ok: true, value: undefined };
			},
		);
		this.filterPanel = new FilterPanel(document, this.catApi, (summaries: CatSummary[]) => {
			this.catDetails.hidden = true;
			fillPicker(this.cat, summaries);
		});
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
		const cats = await this.catApi.getCats();
		if (cats.ok === false) {
			this.message.textContent = cats.error;
			return;
		}
		fillPicker(this.cat, cats.value);

		const archived = await this.catApi.getArchivedCats();
		if (archived.ok === false) {
			this.message.textContent = archived.error;
		} else {
			fillArchivedCats(this.archivedCat, archived.value);
		}
		this.cat.addEventListener("change", async (): Promise<void> => {
			this.changeLocationForm.reset();
			this.changeLocationForm.hidden = true;
			this.changeStatusForm.reset();
			this.changeStatusForm.hidden = true;
			this.medicationPanel.resetForms();
			this.generalNotesPanel.resetForms();
			this.medicalNotesPanel.resetForms();
			this.archiveCatPanel.resetForms();

			this.message.textContent = "";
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
			const location = await this.catApi.changeLoc(id, newLoc);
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
			const status = await this.catApi.changeSts(id, newSts);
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

		/** Medication Panel */
		this.medicationPanel.start();

		/** General notes panel*/
		this.generalNotesPanel.start();

		/** Medical Notes Panel */
		this.medicalNotesPanel.start();

		/** New Cat Panel */
		this.newCatPanel.addCat();

		//Filter Panel
		this.filterPanel.start();

		/** Archive Cat Panel */
		this.archiveCatPanel.start();
	}
	/**
	 * Fetches and displays the selected cat's details, medications,
	 * general notes, and medical notes. Hides the details if no cat is
	 * selected and displays an error message if a request fails.
	 *
	 * @returns {Promise<void>} settles once the cat's information is displayed
	 * or an error is encountered
	 */
	public async showCat(): Promise<Result<void, string>> {
		const id = this.cat.value;
		if (id === "") {
			this.catDetails.hidden = true;
			return { ok: true, value: undefined };
		}
		const cat = await this.catApi.getACat(id);
		if (cat.ok === false) {
			this.message.textContent = cat.error;
			return { ok: false, error: cat.error };
		}
		const genNotes = await this.catApi.getGenNotes(id);
		if (genNotes.ok === false) {
			this.message.textContent = genNotes.error;
			return { ok: false, error: genNotes.error };
		}
		const medNotes = await this.catApi.getMedNotes(id);
		if (medNotes.ok === false) {
			this.message.textContent = medNotes.error;
			return { ok: false, error: medNotes.error };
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
		this.medicalNotesPanel.display(medNotes.value);

		this.catDetails.hidden = false;
		return { ok: true, value: undefined };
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
