import { Result } from "@ubccpsc/210-toolkit";
import { CatApi, type MedData } from "./client/api";
import { requireElement } from "./dom";

export class MedicationPanel {
	private catMedications: HTMLUListElement;
	private addMed: HTMLButtonElement;
	private addMedForm: HTMLFormElement;
	private newMedName: HTMLInputElement;
	private newMedDosage: HTMLInputElement;
	private newMedInstructions: HTMLInputElement;
	private cancelAddMed: HTMLButtonElement;
	private deleteMed: HTMLButtonElement;
	private deleteMedForm: HTMLFormElement;
	private deleteMedName: HTMLInputElement;
	private cancelDeleteMed: HTMLButtonElement;

	private catApi: CatApi;
	private selectedId: () => string;
	private refresh: () => Promise<Result<void, string>>;
	private message: HTMLElement;

	/**
	 * Initializes the medication panel's HTML elements, API access, and callbacks.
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
		this.catMedications = requireElement<HTMLUListElement>(document, "#cat-medications");
		this.addMed = requireElement<HTMLButtonElement>(document, "#add-med");
		this.addMedForm = requireElement<HTMLFormElement>(document, "#add-new-med");
		this.newMedName = requireElement<HTMLInputElement>(document, "#med-name");
		this.newMedDosage = requireElement<HTMLInputElement>(document, "#dosage");
		this.newMedInstructions = requireElement<HTMLInputElement>(document, "#instructions");
		this.cancelAddMed = requireElement<HTMLButtonElement>(document, "#cancel-add-med");
		this.message = requireElement<HTMLElement>(document, "#message");
		this.deleteMed = requireElement<HTMLButtonElement>(document, "#delete-med");
		this.deleteMedForm = requireElement<HTMLFormElement>(document, "#delete-current-med");
		this.deleteMedName = requireElement<HTMLInputElement>(document, "#delete-med-name");
		this.cancelDeleteMed = requireElement<HTMLButtonElement>(document, "#cancel-delete-med");

		this.catApi = catApi;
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
			const newMed = await this.catApi.addNewMed(id, medName, dosage, instructions);
			if (newMed.ok === false) {
				this.message.textContent = newMed.error;
				return;
			}
			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
			this.addMedForm.reset();
			this.addMedForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelAddMed.addEventListener("click", (): void => {
			this.addMedForm.reset();
			this.addMedForm.hidden = true;
			this.message.textContent = "";
		});
		this.deleteMed.addEventListener("click", (): void => {
			this.deleteMedForm.hidden = false;
		});
		this.deleteMedForm.addEventListener("submit", async (event) => {
			event.preventDefault();
			const id = this.selectedId();
			const delMedName = this.deleteMedName.value;
			const delMed = await this.catApi.deleteCurrentMed(id, delMedName);
			if (delMed.ok === false) {
				this.message.textContent = delMed.error;
				return;
			}
			const refresh = await this.refresh();
			if (refresh.ok === false) {
				this.message.textContent = refresh.error;
				return;
			}
			this.deleteMedForm.reset();
			this.deleteMedForm.hidden = true;
			this.message.textContent = "";
		});
		this.cancelDeleteMed.addEventListener("click", (): void => {
			this.deleteMedForm.reset();
			this.deleteMedForm.hidden = true;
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

	/**
	 * Resets and hides the medication form when the selected cat changes.
	 *
	 * @returns {void} clears the unfinished medication input
	 */
	public resetForms(): void {
		this.addMedForm.reset();
		this.addMedForm.hidden = true;
		this.deleteMedForm.reset();
		this.deleteMedForm.hidden = true;
	}
}
