import { Registry } from "../Registry";
import { isStatus, validateCat, validateMed, validateNotes, validateResult } from "../validate";
import { type CatObj, readJsonFile } from "./persistence";

/**
 * The state shared by the server's handlers.
 * Contains the cat registry and the path used for persistence.
 */
export type AppService = {
	registry: Registry;
	path: string;
};

/**
 * Builds the service used by the server by loading the saved registry
 * from a JSON file. If the file does not exist, an empty registry is created.
 *
 * @param {string} path the path to the saved registry file
 * @returns {Promise<AppService>} the service containing the restored
 * registry and its file path
 * @throws {Error} if the file cannot be read, contains invalid JSON,
 * has invalid cat or medication data, or violates the registry invariants
 */
export async function startService(path: string = "data/registry.json"): Promise<AppService> {
	const result = await readJsonFile(path);
	const newCatArr: CatObj[] = [];
	const newArchivedCatArr: { cat: CatObj; reason: string }[] = [];
	const seenCatsIds: string[] = [];

	if (!result.ok) {
		throw new Error(result.error);
	}
	if (result.value === undefined) {
		return { registry: new Registry(), path: path };
	}
	if (!validateResult(result.value)) {
		throw new Error("Saved data invalid");
	}
	const catArr = result.value.activeCats;
	if (!Array.isArray(catArr)) {
		throw new Error("Saved data invalid");
	}
	for (const cat of catArr) {
		if (validateCat(cat)) {
			if (seenCatsIds.includes(cat.id)) {
				throw new Error("Data contains duplicate cat id: " + cat.id);
			}
			seenCatsIds.push(cat.id);
			newCatArr.push(cat);
		} else {
			throw new Error("Saved data contains an invalid cat");
		}
	}
	const archivedCatArr = result.value.archivedCats;
	for (const cat of archivedCatArr) {
		if (
			cat !== null &&
			typeof cat === "object" &&
			validateCat(cat.cat) &&
			typeof cat.reason === "string" &&
			cat.reason.trim() !== ""
		) {
			newArchivedCatArr.push(cat);
		} else {
			throw new Error("Saved data contains invalid archived cat or reason");
		}
	}
	const registry = new Registry();
	for (const archivedCat of newArchivedCatArr) {
		const seenMed: string[] = [];
		registry.addCat(archivedCat.cat.id, archivedCat.cat.name, archivedCat.cat.location);
		registry.changeStatus(archivedCat.cat.id, archivedCat.cat.healthStatus);
		if (validateNotes(archivedCat.cat)) {
			registry.restoreGenNotes(archivedCat.cat.id, archivedCat.cat.genNotes);
			registry.restoreMedNotes(archivedCat.cat.id, archivedCat.cat.medNotes);
		} else {
			throw new Error("Archived Cat Notes must be an array of strings, each note starting with a number");
		}
		const catMeds = archivedCat.cat.meds;
		for (const med of catMeds) {
			if (validateMed(med)) {
				if (seenMed.includes(med.name)) {
					throw new Error("Data contains duplicate medications (" + med.name + ")" + " for " + archivedCat.cat.id);
				}
				seenMed.push(med.name);
				registry.addMed(archivedCat.cat.id, med.name, med.dosage, med.instructions);
			} else {
				throw new Error("Saved data contains an invalid medication");
			}
		}
		registry.archiveCat(archivedCat.cat.id, archivedCat.reason);
	}
	for (const newCat of newCatArr) {
		const seenMed: string[] = [];
		registry.addCat(newCat.id, newCat.name, newCat.location);
		registry.changeStatus(newCat.id, newCat.healthStatus);
		if (validateNotes(newCat)) {
			registry.restoreGenNotes(newCat.id, newCat.genNotes);
			registry.restoreMedNotes(newCat.id, newCat.medNotes);
		} else {
			throw new Error("Notes must be an array of strings, each note starting with a number");
		}
		const catMeds = newCat.meds;
		for (const med of catMeds) {
			if (validateMed(med)) {
				if (seenMed.includes(med.name)) {
					throw new Error("Data contains duplicate medications (" + med.name + ")" + " for " + newCat.id);
				}
				seenMed.push(med.name);
				registry.addMed(newCat.id, med.name, med.dosage, med.instructions);
			} else {
				throw new Error("Saved data contains an invalid medication");
			}
		}
	}
	return { registry: registry, path: path };
}

// export async function startService(path: string = "data/registry.json"): Promise<AppService> {
// 	const result = await readJsonFile(path);
// 	const newCatArr: CatObj[] = [];
// 	const newArchivedCatArr: { cat: CatObj; reason: string }[] = [];
// 	const seenCatsIds: string[] = [];
// 	const seenArchivedCatsIds: string[] = [];

// 	if (!result.ok) {
// 		throw new Error(result.error);
// 	}
// 	if (result.value === undefined) {
// 		return { registry: new Registry(), path: path };
// 	}
// 	if (!validateResult(result.value)) {
// 		throw new Error("Saved data invalid");
// 	}
// 	const catArr = result.value.activeCats;
// 	if (!Array.isArray(catArr)) {
// 		throw new Error("Saved data invalid");
// 	}
// 	for (const cat of catArr) {
// 		if (validateCat(cat)) {
// 			if (seenCatsIds.includes(cat.id)) {
// 				throw new Error("Data contains duplicate cat id: " + cat.id);
// 			}
// 			seenCatsIds.push(cat.id);
// 			newCatArr.push(cat);
// 		} else {
// 			throw new Error("Saved data contains an invalid cat");
// 		}
// 	}
// 	const archivedCatArr = result.value.archivedCats;
// 	for (const cat of archivedCatArr) {
// 		if (
// 			cat !== null &&
// 			typeof cat === "object" &&
// 			validateCat(cat.cat) &&
// 			typeof cat.reason === "string" &&
// 			cat.reason.trim() !== ""
// 		) {
// 			if (seenArchivedCatsIds.includes(cat.cat.id)) {
// 				throw new Error("Data contains duplicate cat id: " + cat.cat.id);
// 			}
// 			seenArchivedCatsIds.push(cat.cat.id);
// 			newArchivedCatArr.push(cat);
// 		} else {
// 			throw new Error("Saved data contains invalid archived cat or reason");
// 		}
// 	}
// 	const registry = new Registry();
// 	for (const newCat of newCatArr) {
// 		const seenMed: string[] = [];
// 		registry.addCat(newCat.id, newCat.name, newCat.location);
// 		registry.changeStatus(newCat.id, newCat.healthStatus);
// 		if (validateNotes(newCat)) {
// 			registry.restoreGenNotes(newCat.id, newCat.genNotes);
// 			registry.restoreMedNotes(newCat.id, newCat.medNotes);
// 		} else {
// 			throw new Error("Notes must be an array of strings, each note starting with a number");
// 		}
// 		const catMeds = newCat.meds;
// 		for (const med of catMeds) {
// 			if (validateMed(med)) {
// 				if (seenMed.includes(med.name)) {
// 					throw new Error("Data contains duplicate medications (" + med.name + ")" + " for " + newCat.id);
// 				}
// 				seenMed.push(med.name);
// 				registry.addMed(newCat.id, med.name, med.dosage, med.instructions);
// 			} else {
// 				throw new Error("Saved data contains an invalid medication");
// 			}
// 		}
// 	}
// 	for (const archivedCat of newArchivedCatArr) {
// 		const seenMed: string[] = [];
// 		registry.addCat(archivedCat.cat.id, archivedCat.cat.name, archivedCat.cat.location);
// 		registry.changeStatus(archivedCat.cat.id, archivedCat.cat.healthStatus);
// 		if (validateNotes(archivedCat.cat)) {
// 			registry.restoreGenNotes(archivedCat.cat.id, archivedCat.cat.genNotes);
// 			registry.restoreMedNotes(archivedCat.cat.id, archivedCat.cat.medNotes);
// 		} else {
// 			throw new Error("Archived Cat Notes must be an array of strings, each note starting with a number");
// 		}
// 		const catMeds = archivedCat.cat.meds;
// 		for (const med of catMeds) {
// 			if (validateMed(med)) {
// 				if (seenMed.includes(med.name)) {
// 					throw new Error("Data contains duplicate medications (" + med.name + ")" + " for " + archivedCat.cat.id);
// 				}
// 				seenMed.push(med.name);
// 				registry.addMed(archivedCat.cat.id, med.name, med.dosage, med.instructions);
// 			} else {
// 				throw new Error("Saved data contains an invalid medication");
// 			}
// 		}
// 		registry.archiveCat(archivedCat.cat.id, archivedCat.reason);
// 	}

// 	return { registry: registry, path: path };
// }
