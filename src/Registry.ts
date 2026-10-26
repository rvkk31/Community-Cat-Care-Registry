import { Cat, type Status } from "./cat";
import { Med } from "./Med";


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
    /**
     * Returns list of cats prescribed the medication
     * @param name the name of the medication
     * @returns list of cats prescribed the medication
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
	public catsNeedingAttention(location: string): Cat[] {
		if (location === "") {
			throw new Error("Location cannot be empty");
		}
		const catsAtLocation = this.catArray.filter((cat: Cat) => cat.getLocation() === location);
		const catsRequiringAttention = catsAtLocation.filter((cat: Cat) => cat.getHealthStatus() === "monitor" || cat.getHealthStatus() === "needs-vet");
		return catsRequiringAttention;
	}
}