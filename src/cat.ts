import { type Result } from "@ubccpsc/210-toolkit/core";

/** The health status of a cat */
export type Status = "healthy" | "monitor" | "needs-vet";

/**
 * A medication given to a cat.
 *
 * INVARIANTS:
 * - name cannot be empty
 * - dosage > 0
 * - instructions cannot be empty
 */
// export type Med = {
// 	name: string;
// 	dosage: number; //per day
// 	instructions: string;
// };

/**
 * A specific cat in a colony.
 *
 * INVARIANTS:
 * - id cannot be empty
 * - name cannot be empty
 * - location cannot be empty
 */
// export type Cat = {
// 	id: string;
// 	name: string;
// 	location: string;
// 	healthstatus: Status;
// 	medication: Med[];
// };

/**
 * A registry of an arbitrary number of cats.
 */
// export type Registry = {
// 	addCat(id: string, name: string, location: string): Result<void, string>;
// 	changeStatus(id: string, status: Status): Result<void, string>;
// 	changeLocation(id: string, location: string): Result<void, string>;
// 	addMed(id: string, name: string, dosage: number, instructions: string): Result<void, string>;
// 	removeMed(id: string, medName: string): Result<void, string>;
// 	getCat(id: string): Result<Cat, string>;
// 	getAllCats(): Cat[];
// 	prescribedMed(medName: string): Cat[];
// 	catsNeedingAttention(location: string): Result<Cat[], string>;
// };

/**
 * The Cat Class. A specific cat in the colony.
 * 
 * INVARIANTS:
 * - id cannot be empty
 * - name cannot be empty
 * - location cannot be empty
 */
export class Cat {
	private id: string;
	private name: string;
	private location: string;
	private healthstatus: Status;
	private medication: Med[];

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
}


/**
 * Makes a new cat object with the required information.
 *
 * INVARIANTS:
 * - Satisfies the Cat invariant
 *
 * @param {string} id the cats unique id
 * @param {string} name the cats name
 * @param {string} location the usual location of the cat
 *
 * @returns {Result<Cat, string>} a new cat object or an error if Cat invariants are not satisfied
 */
export function makeCat(id: string, name: string, location: string): Result<Cat, string> {
	if (id === "" || name === "" || location === "") {
		return { ok: false, error: "id, name, and location cannot be empty" };
	}
	return {
		ok: true,
		value: {
			id: id,
			name: name,
			location: location,
			healthstatus: "healthy",
			medication: [],
		},
	};
}

/**
 * Makes a new medication object with the required information
 *
 * INVARIANTS:
 * - Satisfies the Med invariant
 *
 * @param {string} name the medication's name
 * @param {number} dosage number of times per day to administer the medication
 * @param {string} instructions the medication's instructions
 *
 * @returns {Result<Med, string>} a medication object or error if Med invariants are not satisfied
 */
export function makeMed(name: string, dosage: number, instructions: string): Result<Med, string> {
	if (name === "" || instructions === "" || dosage <= 0) {
		return { ok: false, error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty" };
	}
	return {
		ok: true,
		value: {
			name: name,
			dosage: dosage,
			instructions: instructions,
		},
	};
}

/**
 * Creates a new registry of cats that is initially empty. Any number of Cats in a colony can then be added
 * to the registry.
 *
 * INVARIANTS:
 * - No two cats in the registry have the same id
 * - A cat cannot have the same medication prescribed twice
 * - Satisfies the invariants for Cat and Med
 *
 * @returns {Registry} returns a new registry of cats that is initially empty.
 */
export function makeRegistry(): Registry {
	const catArray: Cat[] = [];
	return {
		/**
		 * Adds a cat to registry or returns an error if
		 * - another cat with same id already exists in registry OR
		 * - the cat's id, name, or location is empty("")
		 *
		 * @param {string} id the id of cat.
		 * @param {string} name the name of cat.
		 * @param {string} location the location of cat.
		 *
		 * @returns {Result<void, string>} adds a cat to registry or returns an error if
		 * - another cat with same id already exists in registry OR
		 * - the cat's id, name, or location is empty("")
		 */
		addCat(id: string, name: string, location: string): Result<void, string> {
			const makeACat: Result<Cat, string> = makeCat(id, name, location);
			if (makeACat.ok === false) {
				return makeACat;
			}
			const newCat: Cat = makeACat.value;
			if (catArray.find((cat: Cat) => cat.id === newCat.id) === undefined) {
				catArray.push(newCat);
				return { ok: true, value: undefined };
			}
			return { ok: false, error: "Cat with this id already exists in registry" };
		},

		/**
		 * Updates health status of cat or returns an error if no cat with the id exists in registry.
		 *
		 * @param {string} id the id of cat.
		 * @param {Status} status the health status of cat.
		 *
		 * @returns {Result<void, string>}  updates health status of cat or returns an error if
		 * no cat with the id exists in registry.
		 */
		changeStatus(id: string, status: Status): Result<void, string> {
			const existsCat: Cat | undefined = catArray.find((cat: Cat) => cat.id === id);
			if (existsCat !== undefined) {
				existsCat.healthstatus = status;
				return { ok: true, value: undefined };
			}
			return { ok: false, error: "Cat with this id does not exist in the registry" };
		},

		/**
		 * Updates location of cat or returns an error if no cat with the id exists in registry
		 * or location is empty.
		 *
		 * @param {string} id the id of cat.
		 * @param {string} location the location of cat.
		 *
		 * @returns {Result<void, string>}  updates location of cat or returns an error if
		 * - no cat with the id exists in registry OR
		 * - location is empty ("")
		 */
		changeLocation(id: string, location: string): Result<void, string> {
			if (location === "") {
				return { ok: false, error: "Location cannot be empty" };
			}
			const existsCat: Cat | undefined = catArray.find((cat: Cat) => cat.id === id);
			if (existsCat !== undefined) {
				existsCat.location = location;
				return { ok: true, value: undefined };
			}
			return { ok: false, error: "Cat with this id does not exist in the registry" };
		},

		/**
		 * Adds medication to a cats medication array or returns an error if
		 * - no cat with the id exists in registry OR
		 * - a medication with the same name already exists in the cats medication array OR
		 * - the medication's name, or instructions are empty OR
		 * - the medication's dosage <= 0
		 *
		 * @param {string} id the id of cat.
		 * @param {string} name the name of medication to add.
		 * @param {number} dosage the dosage per day of medication to add.
		 * @param {string} instructions the medication to add's instructions.
		 *
		 * @returns {Result<void, string>}  adds medication to a cats medication array or returns an error if
		 * - no cat with the id exists in registry OR
		 * - a medication with the same name already exists in the cats medication array OR
		 * - the medication's name, or instructions are empty OR
		 * - the medication's dosage <= 0
		 */
		addMed(id: string, name: string, dosage: number, instructions: string): Result<void, string> {
			const makeAMed: Result<Med, string> = makeMed(name, dosage, instructions);
			if (makeAMed.ok === false) {
				return makeAMed;
			}
			const newMed: Med = makeAMed.value;
			const existsCat: Cat | undefined = catArray.find((cat: Cat) => cat.id === id);
			if (existsCat !== undefined) {
				if (existsCat.medication.find((med: Med) => med.name === newMed.name) === undefined) {
					existsCat.medication.push(newMed);
					return { ok: true, value: undefined };
				}
				return { ok: false, error: "This medication is already prescribed for this cat" };
			}
			return { ok: false, error: "Cat with this id does not exist in the registry" };
		},

		/**
		 * Removes a medication from a cats medication array or returns an error if
		 * - no cat with the id exists in registry OR
		 * - no medication with the name is prescribed for the cat
		 *
		 * @param {string} id the id of cat.
		 * @param {string} medName the name of medication to remove.
		 *
		 * @returns {Result<void, string>}  removes a medication from a cats medication array.
		 * - Returns an error if:
		 *   * no cat with the id exists in registry OR
		 *   * no medication with the name is prescribed for the cat
		 */
		removeMed(id: string, medName: string): Result<void, string> {
			const existsCat: Cat | undefined = catArray.find((cat: Cat) => cat.id === id);
			if (existsCat !== undefined) {
				const newMedArray: Med[] = [];
				if (existsCat.medication.find((med: Med) => med.name === medName) !== undefined) {
					for (const medi of existsCat.medication) {
						if (medi.name !== medName) {
							newMedArray.push(medi);
						}
					}
					existsCat.medication = newMedArray;
					return { ok: true, value: undefined };
				} else {
					return { ok: false, error: "There is no medication with this name prescribed for this cat" };
				}
			}

			return { ok: false, error: "Cat with this id does not exist in the registry" };
		},

		/**
		 * Returns a cat or an error if the cat does not exist in the registry.
		 *
		 * @param {string} id the id of cat.
		 *
		 * @returns {Result<Cat, string>} returns the cat or an error if the cat does not exist in the registry.
		 */
		getCat(id: string): Result<Cat, string> {
			const existsCat: Cat | undefined = catArray.find((cat: Cat) => cat.id === id);
			if (existsCat !== undefined) {
				return {
					ok: true,
					value: {
						id: existsCat.id,
						name: existsCat.name,
						location: existsCat.location,
						healthstatus: existsCat.healthstatus,
						medication: existsCat.medication.map((med: Med) => {
							return {
								name: med.name,
								dosage: med.dosage,
								instructions: med.instructions,
							};
						}),
					},
				};
			}
			return { ok: false, error: "Cat with this id does not exist in the registry" };
		},

		/**
		 * Returns all cats in registry.
		 *
		 *
		 * @returns {Cat []} returns all cats in the registry. Returns empty array if empty registry.
		 */
		getAllCats(): Cat[] {
			return catArray.map((cat: Cat) => {
				return {
					id: cat.id,
					name: cat.name,
					location: cat.location,
					healthstatus: cat.healthstatus,
					medication: cat.medication.map((med: Med) => {
						return {
							name: med.name,
							dosage: med.dosage,
							instructions: med.instructions,
						};
					}),
				};
			});
		},

		/**
		 * Returns an array of cats prescribed a medication. Empty array if no cats are prescribed
		 * the medication.
		 *
		 * @param {string} medName the name of medication.
		 *
		 * @returns {Cat[]} returns an array of cats prescribed the medication. Empty array if no cats are prescribed
		 * the medication.
		 */
		prescribedMed(medName: string): Cat[] {
			const catsTakingMed: Cat[] = catArray.filter((cat: Cat) => {
				for (const med of cat.medication) {
					if (med.name === medName) {
						return true;
					}
				}
				return false;
			});

			return catsTakingMed.map((cat: Cat) => {
				return {
					id: cat.id,
					name: cat.name,
					location: cat.location,
					healthstatus: cat.healthstatus,
					medication: cat.medication.map((med: Med) => {
						return {
							name: med.name,
							dosage: med.dosage,
							instructions: med.instructions,
						};
					}),
				};
			});
		},

		/**
		 * Returns cats at the given location whose health status is
		 * "monitor" or "needs-vet". Returns an error if location is empty.
		 *
		 * @param {string} location the location of cat.
		 *
		 * @returns {Result<Cat[], string>} an array of cats at location or error if location is empty ("").
		 */
		catsNeedingAttention(location: string): Result<Cat[], string> {
			if (location === "") {
				return { ok: false, error: "Location cannot be empty" };
			}
			const catsAtLocation: Cat[] = catArray.filter((cat: Cat) => cat.location === location);
			const catsAttentionLocation: Cat[] = catsAtLocation.filter(
				(cat: Cat) => cat.healthstatus === "monitor" || cat.healthstatus === "needs-vet",
			);

			const newArrayTransformed: Cat[] = catsAttentionLocation.map((cat: Cat) => {
				return {
					id: cat.id,
					name: cat.name,
					location: cat.location,
					healthstatus: cat.healthstatus,
					medication: cat.medication.map((med: Med) => {
						return {
							name: med.name,
							dosage: med.dosage,
							instructions: med.instructions,
						};
					}),
				};
			});
			return {
				ok: true,
				value: newArrayTransformed,
			};
		},
	};
}
