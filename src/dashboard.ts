import { type CatSummary, changeLoc, changeSts, type FetchLike, getACat, getCats, getGenNotes, getMedNotes } from "./client/api";
import { requireElement } from "./dom";



export class Dashboard {
    private cat: HTMLSelectElement;
    private addCat: HTMLButtonElement;
    private filter: HTMLSelectElement;
    private archivedCat: HTMLUListElement;
    private prescribedMed: HTMLInputElement;
    private filterLocation: HTMLInputElement;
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
    private catMedications: HTMLUListElement;
    private addMed: HTMLButtonElement;
    private addMedForm: HTMLFormElement;
    private newMedName: HTMLInputElement;
    private newMedDosage: HTMLInputElement;
    private newMedInstructions: HTMLInputElement;
    private catGeneralNotes: HTMLUListElement;
    private catMedicalNotes: HTMLUListElement;

    private fetchLike: FetchLike;

    public constructor(document: Document, fetchLike: FetchLike) {
        this.cat = requireElement<HTMLSelectElement>(document, "#cat");
        this.addCat = requireElement<HTMLButtonElement>(document, "#add-cat");
        this.filter = requireElement<HTMLSelectElement>(document, "#filter");
        this.archivedCat = requireElement<HTMLUListElement>(document, "#archived-cats");
        this.prescribedMed = requireElement<HTMLInputElement>(document, "#prescribed-med");
        this.filterLocation = requireElement<HTMLInputElement>(document, "#filter-location");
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
        this.catMedications = requireElement<HTMLUListElement>(document, "#cat-medications");
        this.addMed = requireElement<HTMLButtonElement>(document, "#add-med");
        this.addMedForm = requireElement<HTMLFormElement>(document, "#add-new-med");
        this.newMedName = requireElement<HTMLInputElement>(document, "#med-name");
        this.newMedDosage = requireElement<HTMLInputElement>(document, "#dosage");
        this.newMedInstructions = requireElement<HTMLInputElement>(document, "#instructions");
        this.catGeneralNotes = requireElement<HTMLUListElement>(document, "#cat-general-notes");
        this.catMedicalNotes = requireElement<HTMLUListElement>(document, "#cat-medical-notes");

        this.fetchLike = fetchLike;
    } 

    /**
     * Fills the cat picker from the service, connects the controls, and
     * shows the registry's first cat. A service error goes in the message.
     *
     * @returns {Promise<void>} settles once the picker is filled and the first cat is shown
     */
    public async start(): Promise<void> {
        const cats = await getCats(this.fetchLike);
        if (cats.ok === false) {
            this.message.textContent = cats.error;
            return; 
        }
        fillPicker(this.cat, cats.value);
        this.cat.addEventListener("change", async (): Promise<void> => {
            await this.showCat();
        }); 

    }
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

        /** The cats location */
        this.catLocation.textContent = cat.value.location;
        this.changeLocation.addEventListener("click", (): void => {
            this.changeLocationForm.hidden = false;
        });
        this.changeLocationForm.addEventListener("submit", async (event) => {
            event.preventDefault();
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

        /** The cats status */
        this.catStatus.textContent = cat.value.healthStatus;
        this.changeStatus.addEventListener("click", (): void => {
            this.changeStatusForm.hidden = false;
        });
        this.changeStatusForm.addEventListener("submit", async (event) => {
            event.preventDefault();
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
        })

        /** The cats medications */
        this.catMedications.replaceChildren();
        for(const med of cat.value.medications) {
            const li = this.catMedications.ownerDocument.createElement("li");
            li.textContent = med.name + " taken " + med.dosage + " times." + " Instructions: " + med.instructions;
            this.catMedications.append(li);
        }
        this.addMed.addEventListener("click", async (): Promise<void> => {
            const medName = this.newMedName.value;
            const dosage = this.newMedDosage.value;
            const newMed = await addNewMed(this.fetchLike, id, medName,)
        })
        

        this.catGeneralNotes.replaceChildren();
        for(const note of genNotes.value) {
            const li = this.catGeneralNotes.ownerDocument.createElement("li");
            li.textContent = note
            this.catGeneralNotes.append(li);
        }
        this.catMedicalNotes.replaceChildren();
        for(const note of medNotes.value) {
            const li = this.catMedicalNotes.ownerDocument.createElement("li");
            li.textContent = note
            this.catMedicalNotes.append(li);
        }
        this.catDetails.hidden = false; 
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