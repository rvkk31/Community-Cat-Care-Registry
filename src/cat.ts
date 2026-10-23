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

	private findMed(name: string): Med | undefined {
		return this.medication.find((med: Med) => med.getName() === name);
	}

	public constructor (id: string, name: string, location: string) {
		if (id === "" || name === "" || location === "") {
			throw new Error("id, name, and location cannot be empty");
		}
		this.id = id;
		this.name = name;
		this.location = location;
		this.healthstatus = "healthy";
		this.medication = [];
	}
	public getId(): string {
		return this.id;
	}
	public getName(): string {
		return this.name;
	}
	public getHealthStatus(): Status {
		return this.healthstatus;
	}
	public changeHealthStatus(newStatus: Status): void {
		this.healthstatus = newStatus;
	}
	public getLocation(): string {
		return this.location;
	}
	public changeLocation(newLocation: string): void {
		if (newLocation === "") {
			throw new Error("Location cannot be empty");
		}
		this.location = newLocation;
	}
	public getMed(name: string): Med {
		const existsMed = this.findMed(name);
		if (existsMed === undefined) {
			throw new Error("This medication is not prescribed for this cat")
		}
		return existsMed;
	}
	public addMed(name: string, dosage: number, instructions: string): void {
			const newMed: Med = new Med(name, dosage, instructions);
			if (this.findMed(newMed.getName()) === undefined) {
					this.medication.push(newMed);
				} else {
					throw new Error("This medication is already prescribed for this cat")
				}
			}
	public removeMed(name: string): void {
		const existsMed = this.findMed(name)
		if (existsMed === undefined) {
			throw new Error("No medication with this name is prescribed for this cat");
		}
		const i: number = this.medication.indexOf(existsMed);
		this.medication.splice(i, 1);
		}
	public getMedArray(): Med[] {
		return this.medication.slice();
	}
}



