import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { Cat, Status } from "../cat";
import { Registry } from "../Registry";
import { err, ok, type Result } from "../result";

export type MedObj = {
	name: string;
	dosage: number;
	instructions: string;
};

export type CatObj = {
	id: string;
	name: string;
	location: string;
	healthStatus: Status;
	meds: MedObj[];
	genNotes: string[];
	medNotes: string[];
};
/**
 * Reads and parses a JSON file. A file that does not exist is ok with
 * `undefined`; a file that cannot be read or is not JSON is an error.
 * What the parsed value means is for the caller to check.
 *
 * @param {string} path the file to read
 * @returns {Promise<Result<unknown, string>>} ok with the parsed value, ok with
 *   `undefined` when there is no file at `path`, or an error naming the file
 *   and what went wrong
 */
export async function readJsonFile(path: string): Promise<Result<unknown, string>> {
	let text: string;
	try {
		text = await readFile(path, "utf8");
	} catch (error) {
		if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
			return ok(undefined);
		}
		return err("could not read " + path + ": " + String(error));
	}
	try {
		return ok(JSON.parse(text));
	} catch {
		return err(path + " is not valid JSON");
	}
}

/**
 * Writes `value` to `path` as JSON, creating the directory if needed.
 *
 * @param {string} path the file to write
 * @param {unknown} value the value to save; it must survive `JSON.stringify`
 * @returns {Promise<Result<void, string>>} ok once the file is written, or an
 *   error naming the file and what went wrong
 */
export async function writeJsonFile(path: string, value: unknown): Promise<Result<void, string>> {
	try {
		await mkdir(dirname(path), { recursive: true });
		await writeFile(path, JSON.stringify(value, null, 2), "utf8");
		return ok(undefined);
	} catch (error) {
		return err("could not write " + path + ": " + String(error));
	}
}

/**
 * Makes a new cat object from Cat without all its methods
 * @param {Cat} cat the initial Cat object
 * @returns {CatObj} the new cat object which is the initial cat object without its methods
 */
export function catObjForSave(cat: Cat): CatObj {
	const newMedArray: MedObj[] = [];
	for (const med of cat.getMedArray()) {
		newMedArray.push({
			name: med.getName(),
			dosage: med.getDosage(),
			instructions: med.getInstructions(),
		});
	}
	return {
		id: cat.getId(),
		name: cat.getName(),
		location: cat.getLocation(),
		healthStatus: cat.getHealthStatus(),
		meds: newMedArray,
		genNotes: cat.getGenNotes(),
		medNotes: cat.getMedNotes()
	};
}

/**
 * Saves registry to file at path after each change
 *
 * @param {Registry} registry the Cat registry
 * @param {string} path the file path
 * @returns {Promise<Result<void, string>>}
 */
export async function saveRegistry(registry: Registry, path: string): Promise<Result<void, string>> {
	const newCatArr: CatObj[] = [];
	const archivedCatArr: { cat: CatObj, reason: string }[] = [];
	const cats = registry.getAllCats();
	const archivedCats = registry.getArchivedCats();
	for (const cat of cats) {
		const newCat = catObjForSave(cat);
		newCatArr.push(newCat);
	}
	for (const cat of archivedCats) {
		const archCat = catObjForSave(cat.cat);
		archivedCatArr.push({ cat: archCat, reason: cat.reason });
	}
	return await writeJsonFile(path, {
        activeCats: newCatArr,
        archivedCats: archivedCatArr
    });
}


