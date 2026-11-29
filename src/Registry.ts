import { Cat, type Status } from "./cat";
import { Med } from "./Med";

/**
 * Registry class. Any number of Cats in a colony can then be added
 * to the registry.
 *
 * INVARIANTS:
 * - No two active cats in the registry have the same id
 * - Every Cat in registry Satisfies the invariants for Cat
 * - Every Med in Cat satisfies the invariants for Med
 */
export class Registry {
	private catArray: Cat[] = [];
	private archivedCats: { cat: Cat; reason: string }[] = [];

	/**
	 * Finds a cat in the registry by its unique ID.
	 *
	 * @param {string} id the ID of the cat to find
	 * @returns {Cat | undefined} the matching cat, or undefined
	 * if no cat with the given ID exists
	 */
	private findCat(id: string): Cat | undefined {
		return this.catArray.find((cat: Cat) => cat.getId() === id);
	}
	/**
	 * Retrieves a cat from the registry, requiring that it exists.
	 *
	 * @param {string} id the ID of the cat to retrieve
	 * @returns {Cat} the cat with the given ID
	 * @throws {Error} if no cat with the given ID exists
	 */
	private requireCat(id: string): Cat {
		const cat: Cat | undefined = this.findCat(id);

		if (cat === undefined) {
			throw new Error("Cat with this id does not exist in the registry");
		}
		return cat;
	}
	/**
	 * Adds a new cat to the registry.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string} name the name of the cat
	 * @param {string} location the usual location of the cat
	 * @returns {void} adds the new cat to the registry
	 * @throws {Error} if id, name, or location is empty,
	 * or if another cat with the same ID already exists
	 */
	public addCat(id: string, name: string, location: string): void {
		const newCat = new Cat(id, name, location);
		const newCatId = newCat.getId();
		if (this.findCat(newCatId) === undefined) {
			this.catArray.push(newCat);
		} else {
			throw new Error("Cat with this id already exists in registry");
		}
	}
	/**
	 * Changes the health status of a cat in the registry.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {Status} status the new health status of the cat
	 * @returns {void} updates the cat's health status
	 * @throws {Error} if no cat with the given ID exists
	 */
	public changeStatus(id: string, status: Status): void {
		this.requireCat(id).changeHealthStatus(status);
	}
	/**
	 * Changes the recorded location of a cat in the registry.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string} location the new location of the cat
	 * @returns {void} updates the cat's recorded location
	 * @throws {Error} if no cat with the given ID exists,
	 * or if the new location is empty
	 */
	public changeLocation(id: string, location: string): void {
		this.requireCat(id).changeLocation(location);
	}
	/**
	 * Gets a specific medication prescribed to a cat.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string} name the name of the medication
	 * @returns {Med} the medication with the given name
	 * @throws {Error} if the cat does not exist,
	 * or if the medication is not prescribed for that cat
	 */
	public getMed(id: string, name: string): Med {
		return this.requireCat(id).getMed(name);
	}
	/**
	 * Adds a medication to a cat in the registry.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string} name the name of the medication
	 * @param {number} dosage the number of times per day to give the medication
	 * @param {string} instructions instructions for administering the medication
	 * @returns {void} adds the medication to the specified cat
	 * @throws {Error} if the cat does not exist, name or instructions
	 * is empty, dosage is <= 0, or the cat already has a medication
	 * with the same name
	 */
	public addMed(id: string, name: string, dosage: number, instructions: string): void {
		this.requireCat(id).addMed(name, dosage, instructions);
	}
	/**
	 * Removes a medication from a cat in the registry.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string} name the name of the medication to remove
	 * @returns {void} removes the medication from the specified cat
	 * @throws {Error} if the cat does not exist,
	 * or if the medication is not prescribed for that cat
	 */
	public removeMed(id: string, name: string): void {
		this.requireCat(id).removeMed(name);
	}
	/**
	 * Gets all medications prescribed to a specific cat.
	 *
	 * @param {string} id the unique ID of the cat
	 * @returns {Med[]} a shallow copy of the cat's medication array,
	 * or an empty array if the cat has no medications
	 * @throws {Error} if no cat with the given ID exists
	 */
	public getMedArray(id: string): Med[] {
		return this.requireCat(id).getMedArray();
	}
	/**
	 * Gets a cat from the registry using its unique ID.
	 *
	 * @param {string} id the unique ID of the cat to retrieve
	 * @returns {Cat} the cat with the given ID
	 * @throws {Error} if no cat with the given ID exists
	 */
	public getCat(id: string): Cat {
		return this.requireCat(id);
	}
	/**
	 * Gets all cats currently registered in the colony.
	 *
	 * @returns {Cat[]} a shallow copy of the array containing all
	 * registered cats, or an empty array if the registry is empty
	 */
	public getAllCats(): Cat[] {
		return this.catArray.slice();
	}
	/**
	 * Finds all cats in the registry prescribed a given medication.
	 *
	 * @param {string} name the name of the medication to search for
	 * @returns {Cat[]} an array of cats prescribed the medication,
	 * or an empty array if no cats are prescribed that medication
	 */
	public prescribedMed(name: string): Cat[] {
		const catsWithMed: Cat[] = [];
		for (const cat of this.catArray) {
			const filterMedArray = cat.getMedArray().filter((med: Med) => med.getName() === name);
			if (filterMedArray.length !== 0) {
				catsWithMed.push(cat);
			}
		}
		return catsWithMed;
	}
	/**
	 * Finds all cats at a given location that need additional attention.
	 * A cat needs attention if its health status is "monitor" or "needs-vet".
	 *
	 * @param {string} location the location of the cats to search
	 * @returns {Cat[]} an array of cats at the given location with
	 * health status "monitor" or "needs-vet", or an empty array if
	 * no cats at that location need attention
	 * @throws {Error} if the given location is empty
	 */
	public catsNeedingAttention(location: string): Cat[] {
		if (location === "") {
			throw new Error("Location cannot be empty");
		}
		const catsAtLocation = this.catArray.filter((cat: Cat) => cat.getLocation() === location);
		const catsRequiringAttention = catsAtLocation.filter(
			(cat: Cat) => cat.getHealthStatus() === "monitor" || cat.getHealthStatus() === "needs-vet",
		);
		return catsRequiringAttention;
	}
	/**
	 * Adds a general note for a cat
	 *
	 * @param {string} id the cats id
	 * @param {string} note the note to add
	 * @returns {void} adds the general note for the cat
	 * @throws {Error} if the cat does not exist in the registry
	 */
	public addGenNote(id: string, note: string): void {
		this.requireCat(id).addGenNote(note);
	}
	/**
	 * Adds a medical note for a cat
	 *
	 * @param {string} id the cats id
	 * @param {string} note the note to add
	 * @returns {void} adds the medical note for the cat
	 * @throws {Error} if the cat does not exist in the registry
	 */
	public addMedNote(id: string, note: string): void {
		this.requireCat(id).addMedNote(note);
	}
	/**
	 * Removes a general note for a cat
	 *
	 * @param {string} id the cats id
	 * @param {number} num the note number to remove
	 * @returns {void} removes the general note for the cat
	 * @throws {Error} if the cat does not exist in the registry OR
	 * if the note number does not exist for the cat
	 */
	public removeGenNote(id: string, num: number): string {
		return this.requireCat(id).removeGenNote(num);
	}
	/**
	 * Removes a medical note for a cat
	 *
	 * @param {string} id the cats id
	 * @param {number} num the note number to remove
	 * @returns {void} removes the medical note for the cat
	 * @throws {Error} if the cat does not exist in the registry OR
	 * if the note number does not exist for the cat
	 */
	public removeMedNote(id: string, num: number): string {
		return this.requireCat(id).removeMedNote(num);
	}
	/**
	 * Displays the general notes for a cat
	 *
	 * @param id the cats id
	 * @returns {String[]} the general notes for the cat
	 * @throws if the cat does not exist in the registry
	 */
	public showGenNotes(id: string): string[] {
		return this.requireCat(id).getGenNotes();
	}
	/**
	 * Displays the medical notes for a cat
	 *
	 * @param id the cats id
	 * @returns {String[]} the medical notes for the cat
	 * @throws if the cat does not exist in the registry
	 */
	public showMedNotes(id: string): string[] {
		return this.requireCat(id).getMedNotes();
	}
	/**
	 * Restores the general notes for a cat from saved data.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string[]} notes the saved general notes to restore
	 * @returns {void} restores the cat's general notes
	 * @throws {Error} if the cat does not exist in the registry
	 */
	public restoreGenNotes(id: string, notes: string[]): void {
		this.requireCat(id).restoreGenNotes(notes);
	}
	/**
	 * Restores the medical notes for a cat from saved data.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string[]} notes the saved medical notes to restore
	 * @returns {void} restores the cat's medical notes
	 * @throws {Error} if the cat does not exist in the registry
	 */
	public restoreMedNotes(id: string, notes: string[]): void {
		this.requireCat(id).restoreMedNotes(notes);
	}
	/**
	 * Archives a cat by removing it from the active registry and storing
	 * it in the archived cats collection along with the reason.
	 *
	 * @param {string} id the unique ID of the cat to archive
	 * @param {string} reason the reason for archiving the cat
	 * @returns {void} archives the cat and removes it from the active registry
	 * @throws {Error} if the cat does not exist in the registry
	 * or if the archive reason is empty or contains only whitespace
	 */
	public archiveCat(id: string, reason: string): string {
		const index = this.catArray.findIndex((cat: Cat) => cat.getId() === id);
		if (index === -1) {
			throw new Error("Cat does not exist in the registry");
		}
		if (reason.trim() === "") {
			throw new Error("Reason for archiving cannot be empty");
		}
		this.archivedCats.push({ cat: this.catArray[index], reason: reason });
		const archivedCat = this.catArray[index].getId();
		this.catArray.splice(index, 1);
		return archivedCat;
	}
	/**
	 * Gets all archived cats along with their reasons for archiving.
	 *
	 * @returns {{ cat: Cat, reason: string }[]} a shallow copy of the archived
	 * cats array, or an empty array if no cats have been archived
	 */
	public getArchivedCats(): { cat: Cat; reason: string }[] {
		return this.archivedCats.slice();
	}
}
