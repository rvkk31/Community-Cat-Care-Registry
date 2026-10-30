import { Registry } from "../Registry";
import { isStatus } from "../validate";
import { type CatObj, readJsonFile } from "./persistence";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	registry: Registry;
	path: string;
};

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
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
