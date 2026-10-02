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
export type Med = {
	name: string;
	dosage: number; //per day
	instructions: string;
};

/**
 * A specific cat in a colony.
 *
 * INVARIANTS:
 * - id cannot be empty
 * - name cannot be empty
 * - location cannot be empty
 */
export type Cat = {
	id: string;
	name: string;
	location: string;
	healthstatus: Status;
	medication: Med[];
};

/**
 * A registry of an arbitrary number of cats.
 */
export type Registry = {
	addCat(id: string, name: string, location: string): Result<void, string>;
	changeStatus(id: string, status: Status): Result<void, string>;
	changeLocation(id: string, location: string): Result<void, string>;
	addMed(id: string, name: string, dosage: number, instructions: string): Result<void, string>;
	removeMed(id: string, medName: string): Result<void, string>;
	getCat(id: string): Result<Cat, string>;
	getAllCats(): Cat[];
};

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

		changeStatus(id: string, status: Status): Result<void, string> {
			const existsCat: Cat | undefined = catArray.find((cat: Cat) => cat.id === id);
			if (existsCat !== undefined) {
				existsCat.healthstatus = status;
				return { ok: true, value: undefined };
			}
			return { ok: false, error: "Cat with this id does not exist in the registry" };
		},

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
	};
}

/**
 * Shows which cats in the cat registry are prescribed a given medication.We can trust this function
 * satisfies the invariants of makeRegistry, makeMed, and makeCat
 *
 * @param {Cat[]} catList a list of cats
 * @param {string} medName the name of the medication to search for
 *
 * @returns {Cat[]} returns a list of cats prescribed medName. returns empty array if no cats are prescribed medName
 */
export function prescribedMed(catList: Cat[], medName: string): Cat[] {
	const catsTakingMed: Cat[] = catList.filter((cat: Cat) => {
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
			medication: cat.medication,
		};
	});
}

/**
 * Shows which cats in the cat registry at a given location need
 * attention (healthStatus is "monitor" or "needs-vet"). We can trust this function
 * satisfies the invariants of makeRegistry, makeMed, and makeCat
 *
 * @param {Cat[]} catList a list of cats
 * @param {string} location the location to search
 *
 * @returns {Result<Cat[], string>} returns a list of cats from catList who are at location and whose
 * health status is "monitor" or "needs-vet" or an error if the location entered is empty
 */
export function catsNeedingAttention(catList: Cat[], location: string): Result<Cat[], string> {
	if (location === "") {
		return { ok: false, error: "Location cannot be empty" };
	}
	const catsAtLocation: Cat[] = catList.filter((cat: Cat) => cat.location === location);
	const catsAttentionLocation: Cat[] = catsAtLocation.filter(
		(cat: Cat) => cat.healthstatus === "monitor" || cat.healthstatus === "needs-vet",
	);

	const newArrayTransformed: Cat[] = catsAttentionLocation.map((cat: Cat) => {
		return {
			id: cat.id,
			name: cat.name,
			location: cat.location,
			healthstatus: cat.healthstatus,
			medication: cat.medication,
		};
	});
	return {
		ok: true,
		value: newArrayTransformed,
	};
}
