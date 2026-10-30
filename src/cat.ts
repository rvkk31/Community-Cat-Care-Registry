import { existsSync } from "node:fs";
import { Med } from "./Med";

/** The health status of a cat */
export type Status = "healthy" | "monitor" | "needs-vet";

/**
 * The Cat Class. A specific cat in the colony.
 *
 * INVARIANTS:
 * - id cannot be empty
 * - name cannot be empty
 * - location cannot be empty
 * - A cat cannot have the same medication prescribed twice
 */
export class Cat {
	private id: string;
	private name: string;
	private location: string;
	private healthstatus: Status;
	private medication: Med[];

	/**
	 * Finds a medication by its name in the cat's medication array.
	 *
	 * @param {string} name the name of the medication to find
	 * @returns {Med | undefined} the matching medication, or undefined
	 * if no medication with that name exists
	 */
	private findMed(name: string): Med | undefined {
		return this.medication.find((med: Med) => med.getName() === name);
	}
	/**
	 * Creates a cat with the given ID, name, and location.
	 * The cat initially has a healthy status and no medications.
	 *
	 * @param {string} id the unique ID of the cat
	 * @param {string} name the name of the cat
	 * @param {string} location the usual location of the cat
	 * @throws {Error} if id, name, or location is empty
	 */
	public constructor(id: string, name: string, location: string) {
		if (id === "" || name === "" || location === "") {
			throw new Error("id, name, and location cannot be empty");
		}
		this.id = id;
		this.name = name;
		this.location = location;
		this.healthstatus = "healthy";
		this.medication = [];
	}
	/**
	 * Gets the unique ID of the cat.
	 *
	 * @returns {string} the cat's unique ID
	 */
	public getId(): string {
		return this.id;
	}
	/**
	 * Gets the name of the cat.
	 *
	 * @returns {string} the cat's name
	 */
	public getName(): string {
		return this.name;
	}
	/**
	 * Gets the current health status of the cat.
	 *
	 * @returns {Status} the cat's current health status
	 */
	public getHealthStatus(): Status {
		return this.healthstatus;
	}
	/**
	 * Changes the health status of the cat.
	 *
	 * @param {Status} newStatus the new health status of the cat
	 * @returns {void} updates the cat's health status
	 */
	public changeHealthStatus(newStatus: Status): void {
		this.healthstatus = newStatus;
	}
	/**
	 * Gets the usual location of the cat.
	 *
	 * @returns {string} the cat's current recorded location
	 */
	public getLocation(): string {
		return this.location;
	}
	/**
	 * Changes the recorded location of the cat.
	 *
	 * @param {string} newLocation the new location of the cat
	 * @returns {void} updates the cat's location
	 * @throws {Error} if newLocation is empty
	 */
	public changeLocation(newLocation: string): void {
		if (newLocation === "") {
			throw new Error("Location cannot be empty");
		}
		this.location = newLocation;
	}
	/**
	 * Gets a medication prescribed to the cat by its name.
	 *
	 * @param {string} name the name of the medication to retrieve
	 * @returns {Med} the medication with the given name
	 * @throws {Error} if the medication is not prescribed for this cat
	 */
	public getMed(name: string): Med {
		const existsMed = this.findMed(name);
		if (existsMed === undefined) {
			throw new Error("This medication is not prescribed for this cat");
		}
		return existsMed;
	}
	/**
	 * Adds a new medication to the cat's medication array.
	 *
	 * @param {string} name the name of the medication
	 * @param {number} dosage the number of times per day to give the medication
	 * @param {string} instructions instructions for administering the medication
	 * @returns {void} adds the medication to the cat
	 * @throws {Error} if name or instructions is empty, dosage is <= 0,
	 * or a medication with the same name is already prescribed
	 */
	public addMed(name: string, dosage: number, instructions: string): void {
		const newMed: Med = new Med(name, dosage, instructions);
		if (this.findMed(newMed.getName()) === undefined) {
			this.medication.push(newMed);
		} else {
			throw new Error("This medication is already prescribed for this cat");
		}
	}
	/**
	 * Removes a medication from the cat's medication array.
	 *
	 * @param {string} name the name of the medication to remove
	 * @returns {void} removes the specified medication from the cat
	 * @throws {Error} if no medication with that name is prescribed
	 */
	public removeMed(name: string): void {
		const existsMed = this.findMed(name);
		if (existsMed === undefined) {
			throw new Error("No medication with this name is prescribed for this cat");
		}
		const i: number = this.medication.indexOf(existsMed);
		this.medication.splice(i, 1);
	}
	/**
	 * Gets all medications prescribed to the cat.
	 *
	 * @returns {Med[]} a shallow copy of the cat's medication array,
	 * or an empty array if the cat has no medications
	 */
	public getMedArray(): Med[] {
		return this.medication.slice();
	}
}
