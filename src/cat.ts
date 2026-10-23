import { existsSync } from "node:fs";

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

/**
 * The Med class. A specific medication given to a cat in the registry.
 * 
 * INVARIANTS:
 * - name cannot be empty
 * - dosage > 0
 * - instructions cannot be empty
 */
export class Med {
	private name: string;
	private dosage: number; 
	private instructions: string;

	public constructor(name: string, dosage: number, instructions: string) {
		if (name === "" || instructions === "" || dosage <= 0) {
			throw new Error("Medication dosage must be > 0 times per day, and name/instructions cannot be empty");
		}
		this.name = name;
		this.dosage = dosage;
		this.instructions = instructions;
	}
	
	public getName(): string {
		return this.name;
	}

	public getDosage(): number {
		return this.dosage;
	}

	public getInstructions(): string {
		return this.instructions;
	}
}

/**
 * Registry class. Any number of Cats in a colony can then be added
 * to the registry.
 *
 * INVARIANTS:
 * - No two cats in the registry have the same id
 * - Satisfies the invariants for Cat and Med
 */
export class Registry {
	private catArray: Cat[] = [];

	private findCat(id: string): Cat | undefined {
		return this.catArray.find((cat: Cat) => cat.getId() === id);
	}

	private requireCat(id: string): Cat {
    const cat: Cat | undefined = this.findCat(id);

    if (cat === undefined) {
        throw new Error("Cat with this id does not exist in the registry");
    }
    return cat;
	}
	public addCat(id: string, name: string, location: string): void {
			const newCat = new Cat(id, name, location);
			const newCatId = newCat.getId();
			if (this.findCat(newCatId) === undefined) {
				this.catArray.push(newCat);
			} else {
				throw new Error("Cat with this id already exists in registry")
			}
		}
	public changeStatus(id: string, status: Status): void {
			this.requireCat(id).changeHealthStatus(status);
		}
	public changeLocation(id: string, location: string): void {
			this.requireCat(id).changeLocation(location);
		} 
	public getMed(id: string, name: string): Med {
		return this.requireCat(id).getMed(name);
	}
	public addMed(id: string, name: string, dosage: number, instructions: string): void {
		this.requireCat(id).addMed(name, dosage, instructions);
	}
	public removeMed(id: string, name: string): void {
		this.requireCat(id).removeMed(name);
	}
	public getMedArray(id: string): Med[] {
		return this.requireCat(id).getMedArray();
	}
	public getCat(id: string): Cat {
		return this.requireCat(id);
	}
	public getAllCats(): Cat[] {
		return this.catArray.slice();
	}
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
	public catsNeedingAttention(location: string): Cat[] {
		if (location === "") {
			throw new Error("Location cannot be empty");
		}
		const catsAtLocation = this.catArray.filter((cat: Cat) => cat.getLocation() === location);
		const catsRequiringAttention = catsAtLocation.filter((cat: Cat) => cat.getHealthStatus() === "monitor" || cat.getHealthStatus() === "needs-vet");
		return catsRequiringAttention;
	}
}