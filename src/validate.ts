import { Status } from "./cat";
import { CatObj, MedObj } from "./server/persistence";

type ParsedCat = {
	id: string;
	name: string;
	location: string;
};

type ParsedMed = {
	name: string;
	dosage: number;
	instructions: string;
};

/**
 * Checks if given value is a string
 *
 * @param {unknown} value one field of the entered info
 * @param {string} name the name of the value
 * @returns {string} the value if it is a non empty string or error otherwise
 */
export function isString(value: unknown, name: string): string {
	if (typeof value !== "string" || value === "") {
		throw new Error(name + " must be a non empty string");
	}
	return value;
}

/**
 * Checks if given value is a positive whole number
 *
 * @param {unknown} value one field of the entered info
 * @param {string} name the name of the value
 * @returns {number} the value if it is a positive whole number
 */
export function isWholeNum(value: unknown, name: string): number {
	if (typeof value !== "number" || value % 1 !== 0 || value <= 0) {
		throw new Error(name + " must be a whole number > 0");
	}
	return value;
}

/**
 * Checks if given value is a valid Status
 * @param value the given value
 * @returns the Status if given a valid Status or error otherwise
 */
export function statusValid(value: unknown): Status {
	if (value !== "healthy" && value !== "monitor" && value !== "needs-vet") {
		throw new Error("Status must be one of healthy, monitor, or needs-vet");
	}
	return value;
}

export function isStatus(something: unknown): boolean {
	return something === "healthy" || something === "monitor" || something === "needs-vet";
}

/**
 * Checks if the entered id, name, and location are valid
 * @param body the entered id, name, and location
 * @returns an object containing the id, name, and location of the cat or error if enterted info is invalid
 */
export function parseCat(body: unknown): ParsedCat {
	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		throw new Error("body must be a JSON object with id, name, and location");
	}

	const fields: Record<string, unknown> = { ...body };
	const strId = isString(fields.id, "Id");
	const strName = isString(fields.name, "Name");
	const strLocation = isString(fields.location, "Location");

	return { id: strId, name: strName, location: strLocation };
}

/**
 * Checks if the entered medication's name, dosage, and instructions are valid
 * @param body the entered id, name, and location
 * @returns an object containing the name, dosage, and instructions of the med
 * or error if enterted info is invalid
 */
export function parseMed(body: unknown): ParsedMed {
	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		throw new Error("body must be a JSON object with name, dosage, and instructions");
	}

	const fields: Record<string, unknown> = { ...body };
	const strName = isString(fields.name, "Name");
	const numDosage = isWholeNum(fields.dosage, "Dosage");
	const strInstructions = isString(fields.instructions, "Instructions");

	return { name: strName, dosage: numDosage, instructions: strInstructions };
}

/**
 * Validates the Cat info
 * 
 * @param cat the supposed CatObj which is unknown
 * @returns {boolean} true if cat is CatObj, false otherwise
 */
export function validateCat(cat: unknown): cat is CatObj {
    return (
        cat !== null &&
        typeof cat === "object" &&
        "id" in cat &&
        typeof cat.id === "string" &&
        cat.id !== "" &&
        "name" in cat &&
        typeof cat.name === "string" &&
        cat.name !== "" &&
        "location" in cat &&
        typeof cat.location === "string" &&
        cat.location !== "" &&
        "healthStatus" in cat &&
        isStatus(cat.healthStatus) &&
        "meds" in cat &&
        Array.isArray(cat.meds)
    );
}

/**
 * Validates the Notes info
 * 
 * @param cat the CatObj 
 * @returns {boolean} true if notes are array of strings with correct format, false otherwise
 */
export function validateNotes(cat: CatObj): boolean {
	return Array.isArray(cat.genNotes) && Array.isArray(cat.medNotes)
	&& cat.genNotes.every((note: unknown) => typeof note === "string" && /^\d+\. /.test(note))
	&& cat.medNotes.every((note: unknown) => typeof note === "string" && /^\d+\. /.test(note))
}

/**
 * Validates the Med info
 * 
 * @param cat the supposed MedObj 
 * @returns {boolean} true if med is MedObj, false otherwise
 */
export function validateMed(med: unknown): med is MedObj {
	return (
		med !== null &&
		typeof med === "object" &&
		"name" in med &&
		typeof med.name === "string" &&
		med.name !== "" &&
		"dosage" in med &&
		typeof med.dosage === "number" &&
		med.dosage > 0 &&
		Number.isInteger(med.dosage) &&
		"instructions" in med &&
		typeof med.instructions === "string" &&
		med.instructions !== ""
	);
}

/**
 * Validates the structure of the saved registry data.
 *
 * @param {unknown} value the parsed JSON data to validate
 * @returns {boolean} true if the value is an object containing
 * activeCats and archivedCats arrays, false otherwise
 */
export function validateResult(value: unknown): value is {
    activeCats: CatObj[];
    archivedCats: { cat: CatObj; reason: string }[];
} {
    return (
        value !== null &&
        typeof value === "object" &&
        "activeCats" in value &&
        "archivedCats" in value &&
        Array.isArray(value.activeCats) &&
        Array.isArray(value.archivedCats)
    );
}