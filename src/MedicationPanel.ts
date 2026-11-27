import { type FetchLike, type MedData, addNewMed } from "./client/api";
import { requireElement } from "./dom";


export class MedicationPanel {
    private catMedications: HTMLUListElement;
    private addMed: HTMLButtonElement;
    private addMedForm: HTMLFormElement;
    private newMedName: HTMLInputElement;
    private newMedDosage: HTMLInputElement;
    private newMedInstructions: HTMLInputElement;
    private cancelAddMed: HTMLButtonElement;

    private fetchLike: FetchLike;
    private selectedId: () => string;
    private refresh: () => Promise<void>;
    private message: HTMLElement;

    /**
    * Initializes the medication panel's HTML elements, API access, and callbacks.
    *
    * @param {Document} document the HTML document
    * @param {FetchLike} fetchLike the function to send requests with
    * @param {() => string} selectedId retrieves the currently selected cat's ID
    * @param {() => Promise<void>} refresh refreshes the selected cat's information
    */
    public constructor(document: Document, fetchLike: FetchLike, selectedId: () => string, refresh: () => Promise<void>) {
        this.catMedications = requireElement<HTMLUListElement>(document, "#cat-medications");
        this.addMed = requireElement<HTMLButtonElement>(document, "#add-med");
        this.addMedForm = requireElement<HTMLFormElement>(document, "#add-new-med");
        this.newMedName = requireElement<HTMLInputElement>(document, "#med-name");
        this.newMedDosage = requireElement<HTMLInputElement>(document, "#dosage");
        this.newMedInstructions = requireElement<HTMLInputElement>(document, "#instructions");
        this.cancelAddMed = requireElement<HTMLButtonElement>(document, "#cancel-add-med");
        this.message = requireElement<HTMLElement>(document, "#message");

        this.fetchLike = fetchLike;
        this.selectedId = selectedId;
        this.refresh = refresh;
    }
    /**
    * Registers event listeners for adding and cancelling medication.
    * Validates dosage, submits new medications to the service, and refreshes
    * the cat's information after successful submission. Displays errors if needed.
    *
    * @returns {void} registers the event listeners
    */
    public start(): void {
        this.addMed.addEventListener("click", (): void => {
            this.addMedForm.hidden = false;
        });
        this.addMedForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const id = this.selectedId();
            const medName = this.newMedName.value;
            const dosage = Number(this.newMedDosage.value);
            if (!Number.isInteger(dosage) || dosage <= 0) {
                this.message.textContent = "Dosage must be a positive whole number";
                return;
            }
            const instructions = this.newMedInstructions.value;
            const newMed = await addNewMed(this.fetchLike, id, medName, dosage, instructions);
            if (newMed.ok === false) {
                this.message.textContent = newMed.error;
                return;
            }
            await this.refresh();
            this.addMedForm.reset();
            this.addMedForm.hidden = true;
            this.message.textContent = "";
        });
        this.cancelAddMed.addEventListener("click", (): void => {
            this.addMedForm.reset();
            this.addMedForm.hidden = true;
            this.message.textContent = "";
        });
    }
    /**
    * Replaces the displayed medication list with the selected cat's medications.
    *
    * @param {MedData[]} meds the medications to display
    * @returns {void} updates the medication list
    */
    public display(meds: MedData[]): void {
        this.catMedications.replaceChildren();
		for (const med of meds) {
			const li = this.catMedications.ownerDocument.createElement("li");
			li.textContent = med.name + " taken " + med.dosage + " times." + " Instructions: " + med.instructions;
			this.catMedications.append(li);
		}
    }
}