import { Registry } from "../Registry";
import { isStatus } from "../validate";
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
	const seenCatsIds: string[] = [];

	if (!result.ok) {
		throw new Error(result.error);
	}
	if (result.value === undefined) {
		return { registry: new Registry(), path: path };
	}
	const catArr = result.value;
	if (!Array.isArray(catArr)) {
		throw new Error("Saved data invalid");
	}
	for (const cat of catArr) {
		if (
			cat !== null &&
       		typeof cat === "object" &&
			typeof cat.id === "string" &&
			cat.id !== "" &&
			typeof cat.name === "string" &&
			cat.name !== "" &&
			typeof cat.location === "string" &&
			cat.location !== "" &&
			isStatus(cat.healthStatus) &&
			Array.isArray(cat.meds)
		) {
			if (seenCatsIds.includes(cat.id)) {
				throw new Error("Data contains duplicate cat id: " + cat.id);
			}
			seenCatsIds.push(cat.id);
			newCatArr.push(cat);
		} else {
			throw new Error("Saved data contains an invalid cat");
		}
	}
	const registry = new Registry();
	for (const newCat of newCatArr) {
		const seenMed: string[] = [];
		registry.addCat(newCat.id, newCat.name, newCat.location);
		registry.changeStatus(newCat.id, newCat.healthStatus);
		const catMeds = newCat.meds;
		for (const med of catMeds) {
			if (
				med !== null &&
        		typeof med === "object" &&
				typeof med.name === "string" &&
				med.name !== "" &&
				typeof med.dosage === "number" &&
				med.dosage > 0 &&
				med.dosage % 1 === 0 &&
				typeof med.instructions === "string" &&
				med.instructions !== ""
			) {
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
