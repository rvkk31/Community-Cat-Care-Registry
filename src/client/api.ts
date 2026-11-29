import type { Result } from "@ubccpsc/210-toolkit/core";
import { Status } from "../cat";

/** The shape of `fetch`: the browser's own function has this type. */
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** One entry of GET /cats */
export type CatSummary = {
	id: string;
	name: string;
	location: string;
};

/** The body of GET /cats/:id */
export type CatDetails = {
	id: string;
	name: string;
	location: string;
	healthStatus: Status;
	medications: MedData[];
};

export type MedData = {
	name: string;
	dosage: number;
	instructions: string;
};

export type ArchivedCat = {
	cat: CatSummary;
	reason: string;
};

// --- shape checking ----------------------------------------------------------
// A JSON body is `unknown` until it is checked. These helpers check it.

/**
 * The fields of a JSON object.
 *
 * @param {unknown} value a parsed JSON value
 * @returns {Record<string, unknown> | undefined} a shallow copy of its fields, or undefined if value
 *   is null, an array, or not an object
 */
function fieldsOf(value: unknown): Record<string, unknown> | undefined {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return undefined;
	}
	return Object.fromEntries(Object.entries(value));
}

/**
 * Checks every element of a JSON array with `toItem`, stopping at the first bad one.
 *
 * @param {unknown} value a parsed JSON value
 * @param {(item: unknown) => Result<T, string>} toItem the check for one element
 * @returns {Result<T[], string>} the checked elements, in order, or "expected a list" or the first
 *   bad element's error
 */
function toList<T>(value: unknown, toItem: (item: unknown) => Result<T, string>): Result<T[], string> {
	if (Array.isArray(value) === false) {
		return { ok: false, error: "expected a list" };
	}
	const items: T[] = [];
	for (const element of value as unknown[]) {
		const item = toItem(element);
		if (item.ok === false) {
			return item;
		}
		items.push(item.value);
	}
	return { ok: true, value: items };
}

/**
 * Checks that a value is a Cat Object.
 *
 * @param {unknown} value one entry of the GET /stations body
 * @returns {Result<StationSummary, string>} the summary, or "expected a cat object" or the
 *   first bad field's error
 */
function toCatSummary(value: unknown): Result<CatSummary, string> {
	const fields = fieldsOf(value);
	if (fields === undefined) {
		return { ok: false, error: "expected a cat object" };
	}
	const id = stringField(fields, "id");
	const name = stringField(fields, "name");
	const location = stringField(fields, "location");
	if (id.ok === false) {
		return id;
	}
	if (name.ok === false) {
		return name;
	}
	if (location.ok === false) {
		return location;
	}
	return { ok: true, value: { id: id.value, name: name.value, location: location.value } };
}

/**
 * Checks that a value is a numbered string
 *
 * @param {unknown} value one entry of the cats/:id/general-notes body
 * @returns {Result<StationSummary, string>} the notes, or "expected a list" or the
 *   first bad rows error
 */
export function toNotes(value: unknown): Result<string[], string> {
	if (Array.isArray(value) === false) {
		return { ok: false, error: "expected a list" };
	}

	for (const note of value) {
		if (typeof note !== "string" || !/^\d+\. /.test(note)) {
			return { ok: false, error: "expected a numbered note" };
		}
	}

	return { ok: true, value: value };
}

/**
 * Checks that a value is a valid cat object.
 *
 * @param {unknown} value the parsed body of GET /cats/:id
 * @returns {Result<CatDetails, string>} the cat's details, or an error if
 *   the value is not a valid cat object or contains invalid fields
 */
export function toCat(value: unknown): Result<CatDetails, string> {
	const fields = fieldsOf(value);

	if (fields === undefined) {
		return { ok: false, error: "expected a cat object" };
	}

	const id = stringField(fields, "id");
	const name = stringField(fields, "name");
	const location = stringField(fields, "location");
	const healthStatus = validStatus(fields, "healthstatus");
	const medications = isMedArray(fields, "medication");

	if (id.ok === false) {
		return id;
	}
	if (name.ok === false) {
		return name;
	}
	if (location.ok === false) {
		return location;
	}
	if (healthStatus.ok === false) {
		return healthStatus;
	}
	if (medications.ok === false) {
		return medications;
	}

	return {
		ok: true,
		value: {
			id: id.value,
			name: name.value,
			location: location.value,
			healthStatus: healthStatus.value,
			medications: medications.value,
		},
	};
}

/**
 * One field that must be a non-empty string.
 *
 * @param {Record<string, unknown>} fields an object's fields
 * @param {string} name the field to read
 * @returns {Result<string, string>} the string, or "expected a string for <name>"
 */
function stringField(fields: Record<string, unknown>, name: string): Result<string, string> {
	const value = fields[name];
	if (typeof value !== "string" || value.trim() === "") {
		return { ok: false, error: "expected a string for " + name };
	}
	return { ok: true, value: value };
}

/**
 * Checks that a field contains a valid cat health status.
 *
 * @param {Record<string, unknown>} fields the object's fields
 * @param {string} name the field to check
 * @returns {Result<Status, string>} the valid health status, or an error
 *   if the field is not "healthy", "monitor", or "needs-vet"
 */
function validStatus(fields: Record<string, unknown>, name: string): Result<Status, string> {
	const value = fields[name];
	if (value !== "healthy" && value !== "monitor" && value !== "needs-vet") {
		return { ok: false, error: "expected a status for " + name };
	}
	return { ok: true, value: value };
}

/**
 * Checks that a field contains an array of valid medication objects.
 *
 * @param {Record<string, unknown>} fields the object's fields
 * @param {string} name the field to check
 * @returns {Result<MedData[], string>} the validated medications, or an error
 *   if the field is not an array or contains an invalid medication
 */
function isMedArray(fields: Record<string, unknown>, name: string): Result<MedData[], string> {
	const value = fields[name];

	if (!Array.isArray(value)) {
		return { ok: false, error: "expected a list for " + name };
	}

	const meds: MedData[] = [];

	for (const med of value) {
		const medFields = fieldsOf(med);

		if (medFields === undefined) {
			return { ok: false, error: "expected a medication object" };
		}

		const medName = stringField(medFields, "name");
		const instructions = stringField(medFields, "instructions");
		const dosage = medFields.dosage;

		if (medName.ok === false) {
			return medName;
		}
		if (instructions.ok === false) {
			return instructions;
		}
		if (typeof dosage !== "number" || !Number.isInteger(dosage) || dosage <= 0) {
			return { ok: false, error: "expected a positive dosage" };
		}

		meds.push({
			name: medName.value,
			dosage: dosage,
			instructions: instructions.value,
		});
	}
	return { ok: true, value: meds };
}

/**
 * Checks that a value is a valid archived cat object.
 *
 * @param {unknown} value one entry of the GET /cats/archived body
 * @returns {Result<ArchivedCat, string>} the archived cat and reason,
 *   or an error if the object contains invalid fields
 */
function toArchivedCat(value: unknown): Result<ArchivedCat, string> {
	const fields = fieldsOf(value);

	if (fields === undefined) {
		return { ok: false, error: "expected an archived cat object" };
	}

	const cat = toCatSummary(fields.cat);
	const reason = stringField(fields, "reason");

	if (cat.ok === false) {
		return cat;
	}

	if (reason.ok === false) {
		return reason;
	}

	return {
		ok: true,
		value: {
			cat: cat.value,
			reason: reason.value,
		},
	};
}

// --- talking to the service --------------------------------------------------

/**
 * A response's body, parsed as JSON.
 *
 * @param {Response} response the response
 * @returns {Promise<unknown>} the parsed body, or undefined if it is not JSON; never rejects
 */
async function bodyOf(response: Response): Promise<unknown> {
	try {
		return await response.json();
	} catch {
		return undefined;
	}
}

/**
 * The error message a failure response carries.
 *
 * @param {number} status the response's status code
 * @param {unknown} body the parsed body
 * @returns {string} the body's `error` string, or "the tide service answered with status <status>"
 */
function failureMessage(status: number, body: unknown): string {
	const fields = fieldsOf(body);
	if (fields !== undefined && typeof fields.error === "string") {
		return fields.error;
	}
	return "the tide service answered with status " + status;
}

/**
 * GETs a relative URL. A network failure, such as the service not running, is an error, not an
 * exception.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} url a relative URL, such as "cats/Ash"
 * @returns {Promise<Result<unknown, string>>} the parsed body; or the server's error message for a
 *  failure status, or "could not reach the registry: <reason>"; never rejects
 */
async function getJson(fetchLike: FetchLike, url: string): Promise<Result<unknown, string>> {
	try {
		const response = await fetchLike(url);
		const body = await bodyOf(response);
		if (response.ok === false) {
			return { ok: false, error: failureMessage(response.status, body) };
		}
		return { ok: true, value: body };
	} catch (error) {
		return { ok: false, error: "could not reach the registry: " + String(error) };
	}
}

// The API ----------------------------------------------------------------------------------

/**
 * Defines the operations that the frontend can perform on the Cat Registry.
 * Dashboard and its panels depend on this interface rather than directly
 * making HTTP requests. Implementations such as HttpCatApi provide these
 * operations, while fake implementations can be used for testing.
 */
export interface CatApi {
	getCats(): Promise<Result<CatSummary[], string>>;

	getACat(id: string): Promise<Result<CatDetails, string>>;

	addACat(id: string, name: string, location: string): Promise<Result<void, string>>;

	getGenNotes(id: string): Promise<Result<string[], string>>;

	getMedNotes(id: string): Promise<Result<string[], string>>;

	changeLoc(id: string, newLocation: string): Promise<Result<void, string>>;

	changeSts(id: string, newStatus: string): Promise<Result<void, string>>;

	addNewMed(id: string, name: string, dosage: number, instructions: string): Promise<Result<void, string>>;

	deleteCurrentMed(id: string, medName: string): Promise<Result<void, string>>;

	addNewGenNote(id: string, note: string): Promise<Result<void, string>>;

	addNewMedNote(id: string, note: string): Promise<Result<void, string>>;

	deleteExisitingGenNote(id: string, noteNum: number): Promise<Result<void, string>>;

	deleteExisitingMedNote(id: string, noteNum: number): Promise<Result<void, string>>;

	getAttentionCats(location: string): Promise<Result<CatSummary[], string>>;

	getCatsByMed(medName: string): Promise<Result<CatSummary[], string>>;

	archiveCatById(id: string, reason: string): Promise<Result<void, string>>;

	getArchivedCats(): Promise<Result<ArchivedCat[], string>>;
}

/**
 * Implements the CatApi interface using HTTP requests to communicate
 * with the Cat Registry service. Each method delegates to the corresponding
 * function in client/api.ts using the stored FetchLike function.
 */
export class HttpsApi implements CatApi {
	private fetchLike: FetchLike;

	public constructor(fetchLike: FetchLike) {
		this.fetchLike = fetchLike;
	}

	/**
	 * GET /cats: every cat, in registry order
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @returns {Promise<Result<StationSummary[], string>>} the cats; otherwise getJson's error, or a
	 *   shape error if the body is malformed
	 */
	public async getCats(): Promise<Result<CatSummary[], string>> {
		const body = await getJson(this.fetchLike, "cats");
		if (body.ok === false) {
			return body;
		}
		return toList(body.value, toCatSummary);
	}

	/**
	 * GET /cats/:id: a cat in the registry
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cats id
	 * @returns {Promise<Result<CatDetails, string>>} the cat; otherwise getJson's error, or a
	 *   shape error if the body is malformed
	 */
	public async getACat(id: string): Promise<Result<CatDetails, string>> {
		const body = await getJson(this.fetchLike, "cats/" + encodeURIComponent(id));
		if (body.ok === false) {
			return body;
		}
		return toCat(body.value);
	}

	/**
	 * POST /cats adds a new cat to the registry
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {string} name the cat's name
	 * @param {string} location the cat's location
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async addACat(id: string, name: string, location: string): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ id: id, name: name, location: location }),
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}
			const body = await bodyOf(response);
			const cat = toCatSummary(body);

			if (cat.ok === false) {
				return {
					ok: false,
					error: "Invalid registration response: " + cat.error,
				};
			}
			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * GET cats/:id/general-notes: a cats general notes
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cats id
	 * @returns {Promise<Result<string[], string>>} the cat's general notes; otherwise getJson's error, or a
	 *   shape error if the body is malformed
	 */
	public async getGenNotes(id: string): Promise<Result<string[], string>> {
		const notes = await getJson(this.fetchLike, "cats/" + encodeURIComponent(id) + "/general-notes");
		if (notes.ok === false) {
			return notes;
		}

		return toNotes(notes.value);
	}

	/**
	 * GET cats/:id/medical-notes: a cats medical notes
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cats id
	 * @returns {Promise<Result<string[], string>>} the cat's medical notes; otherwise getJson's error, or a
	 *   shape error if the body is malformed
	 */
	public async getMedNotes(id: string): Promise<Result<string[], string>> {
		const notes = await getJson(this.fetchLike, "cats/" + encodeURIComponent(id) + "/medical-notes");
		if (notes.ok === false) {
			return notes;
		}

		return toNotes(notes.value);
	}

	/**
	 * PUT /cats/:id/location: updates a cat's location.
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {string} newLocation the new location
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async changeLoc(id: string, newLocation: string): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/location", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(newLocation),
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			if (typeof body !== "string" || body !== newLocation) {
				return {
					ok: false,
					error: "Invalid location update response",
				};
			}

			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * PUT /cats/:id/location: updates a cat's status.
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {string} newStatus the new location
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async changeSts(id: string, newStatus: string): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/status", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(newStatus),
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}
			const body = await bodyOf(response);
			if ((body !== "healthy" && body !== "monitor" && body !== "needs-vet") || body !== newStatus) {
				return {
					ok: false,
					error: "Invalid health status update response",
				};
			}
			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * POST /cats/:id/med adds a new medication to a cat
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {string} name the new medications name
	 * @param {number} dosage the new medications dosage
	 * @param {string} instructions the new medications instructions
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async addNewMed(
		id: string,
		name: string,
		dosage: number,
		instructions: string,
	): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/med", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name: name, dosage: dosage, instructions: instructions }),
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			const med = isMedArray({ medication: [body] }, "medication");

			if (med.ok === false) {
				return {
					ok: false,
					error: "Invalid medication response: " + med.error,
				};
			}

			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	public async deleteCurrentMed(id: string, medName: string): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/meds/" + encodeURIComponent(medName), {
				method: "DELETE",
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			if (typeof body !== "string" || body !== medName) {
				return {
					ok: false,
					error: "Invalid medication deletion response",
				};
			}

			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * POST /cats/:id/general-notes adds a new general note to a cat
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {string} note the new general note to add
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async addNewGenNote(id: string, note: string): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/general-notes", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(note),
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			if (typeof body !== "string" || body.trim() === "" || body !== note) {
				return {
					ok: false,
					error: "Invalid general note creation response",
				};
			}

			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * POST /cats/:id/medical-notes adds a new medical note to a cat
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {string} note the new medical note to add
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async addNewMedNote(id: string, note: string): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/medical-notes", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(note),
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			if (typeof body !== "string" || body.trim() === "" || body !== note) {
				return {
					ok: false,
					error: "Invalid medical note creation response",
				};
			}

			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * DELETE /cats/:id/general-notes/:num removes a general note for a cat
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {number} noteNum the general note number to remove
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async deleteExisitingGenNote(id: string, noteNum: number): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike(
				"cats/" + encodeURIComponent(id) + "/general-notes/" + encodeURIComponent(noteNum),
				{
					method: "DELETE",
				},
			);

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			if (typeof body !== "string" || body.trim() === "") {
				return {
					ok: false,
					error: "Invalid general note deletion response",
				};
			}
			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * DELETE /cats/:id/medical-notes/:num removes a medical note for a cat
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {number} noteNum the medical note number to remove
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async deleteExisitingMedNote(id: string, noteNum: number): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike(
				"cats/" + encodeURIComponent(id) + "/medical-notes/" + encodeURIComponent(noteNum),
				{
					method: "DELETE",
				},
			);

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			if (typeof body !== "string" || body.trim() === "") {
				return {
					ok: false,
					error: "Invalid medical note deletion response",
				};
			}
			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * GET /cats/attention: retrieves cats needing attention at a given location.
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} location the location to filter cats by
	 * @returns {Promise<Result<CatSummary[], string>>} the matching cats, or an error
	 *   if the request fails or the response body is malformed
	 */
	public async getAttentionCats(location: string): Promise<Result<CatSummary[], string>> {
		const body = await getJson(this.fetchLike, "cats/search/attention?location=" + encodeURIComponent(location));

		if (body.ok === false) {
			return body;
		}

		return toList(body.value, toCatSummary);
	}

	/**
	 * GET /meds/:med/cats: retrieves cats prescribed a specific medication.
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} medName the medication name to filter cats by
	 * @returns {Promise<Result<CatSummary[], string>>} the matching cats, or an error
	 *   if the request fails or the response body is malformed
	 */
	public async getCatsByMed(medName: string): Promise<Result<CatSummary[], string>> {
		const body = await getJson(this.fetchLike, "meds/" + encodeURIComponent(medName) + "/cats");

		if (body.ok === false) {
			return body;
		}

		return toList(body.value, toCatSummary);
	}

	/**
	 * POST /cats/:id/archive: archives a cat with a reason.
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @param {string} id the cat's ID
	 * @param {string} reason the reason for archiving the cat
	 * @returns {Promise<Result<void, string>>} success or an error message
	 */
	public async archiveCatById(id: string, reason: string): Promise<Result<void, string>> {
		try {
			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/archive", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(reason),
			});

			if (response.ok === false) {
				const body = await bodyOf(response);
				return {
					ok: false,
					error: failureMessage(response.status, body),
				};
			}

			const body = await bodyOf(response);
			if (typeof body !== "string" || body !== id) {
				return {
					ok: false,
					error: "Invalid archive response",
				};
			}

			return { ok: true, value: undefined };
		} catch (error) {
			return {
				ok: false,
				error: "could not reach the registry: " + String(error),
			};
		}
	}

	/**
	 * GET /cats/archived: retrieves all archived cats and their archive reasons.
	 *
	 * @param {FetchLike} fetchLike the function to send the request with
	 * @returns {Promise<Result<ArchivedCat[], string>>} the archived cats,
	 *   or an error if the request fails or the response body is malformed
	 */
	public async getArchivedCats(): Promise<Result<ArchivedCat[], string>> {
		const body = await getJson(this.fetchLike, "cats/archive/list");

		if (body.ok === false) {
			return body;
		}

		return toList(body.value, toArchivedCat);
	}
}

// export class HttpsApi implements CatApi {
// 	private fetchLike: FetchLike;

// 	public constructor(fetchLike: FetchLike) {
// 		this.fetchLike = fetchLike;
// 	}

// 	/**
// 	 * GET /cats: every cat, in registry order
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @returns {Promise<Result<StationSummary[], string>>} the cats; otherwise getJson's error, or a
// 	 *   shape error if the body is malformed
// 	 */
// 	public async getCats(): Promise<Result<CatSummary[], string>> {
// 		const body = await getJson(this.fetchLike, "cats");
// 		if (body.ok === false) {
// 			return body;
// 		}
// 		return toList(body.value, toCatSummary);
// 	}

// 	/**
// 	 * GET /cats/:id: a cat in the registry
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cats id
// 	 * @returns {Promise<Result<CatDetails, string>>} the cat; otherwise getJson's error, or a
// 	 *   shape error if the body is malformed
// 	 */
// 	public async getACat(id: string): Promise<Result<CatDetails, string>> {
// 		const body = await getJson(this.fetchLike, "cats/" + encodeURIComponent(id));
// 		if (body.ok === false) {
// 			return body;
// 		}
// 		return toCat(body.value);
// 	}

// 	/**
// 	 * POST /cats adds a new cat to the registry
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {string} name the cat's name
// 	 * @param {string} location the cat's location
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async addACat(id: string, name: string, location: string): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats", {
// 				method: "POST",
// 				headers: { "Content-Type": "application/json" },
// 				body: JSON.stringify({ id: id, name: name, location: location }),
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * GET cats/:id/general-notes: a cats general notes
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cats id
// 	 * @returns {Promise<Result<string[], string>>} the cat's general notes; otherwise getJson's error, or a
// 	 *   shape error if the body is malformed
// 	 */
// 	public async getGenNotes(id: string): Promise<Result<string[], string>> {
// 		const notes = await getJson(this.fetchLike, "cats/" + encodeURIComponent(id) + "/general-notes");
// 		if (notes.ok === false) {
// 			return notes;
// 		}

// 		return toNotes(notes.value);
// 	}

// 	/**
// 	 * GET cats/:id/medical-notes: a cats medical notes
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cats id
// 	 * @returns {Promise<Result<string[], string>>} the cat's medical notes; otherwise getJson's error, or a
// 	 *   shape error if the body is malformed
// 	 */
// 	public async getMedNotes(id: string): Promise<Result<string[], string>> {
// 		const notes = await getJson(this.fetchLike, "cats/" + encodeURIComponent(id) + "/medical-notes");
// 		if (notes.ok === false) {
// 			return notes;
// 		}

// 		return toNotes(notes.value);
// 	}

// 	/**
// 	 * PUT /cats/:id/location: updates a cat's location.
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {string} newLocation the new location
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async changeLoc(id: string, newLocation: string): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/location", {
// 				method: "PUT",
// 				headers: { "Content-Type": "application/json" },
// 				body: JSON.stringify(newLocation),
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * PUT /cats/:id/location: updates a cat's status.
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {string} newStatus the new location
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async changeSts(id: string, newStatus: string): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/status", {
// 				method: "PUT",
// 				headers: { "Content-Type": "application/json" },
// 				body: JSON.stringify(newStatus),
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * POST /cats/:id/med adds a new medication to a cat
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {string} name the new medications name
// 	 * @param {number} dosage the new medications dosage
// 	 * @param {string} instructions the new medications instructions
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async addNewMed(
// 		id: string,
// 		name: string,
// 		dosage: number,
// 		instructions: string,
// 	): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/med", {
// 				method: "POST",
// 				headers: { "Content-Type": "application/json" },
// 				body: JSON.stringify({ name: name, dosage: dosage, instructions: instructions }),
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	public async deleteCurrentMed(id: string, medName: string): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/meds/"
// 			+ encodeURIComponent(medName),
// 			{
// 				method: "DELETE"
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * POST /cats/:id/general-notes adds a new general note to a cat
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {string} note the new general note to add
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async addNewGenNote(id: string, note: string): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/general-notes", {
// 				method: "POST",
// 				headers: { "Content-Type": "application/json" },
// 				body: JSON.stringify(note),
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * POST /cats/:id/medical-notes adds a new medical note to a cat
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {string} note the new medical note to add
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async addNewMedNote(id: string, note: string): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/medical-notes", {
// 				method: "POST",
// 				headers: { "Content-Type": "application/json" },
// 				body: JSON.stringify(note),
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * DELETE /cats/:id/general-notes/:num removes a general note for a cat
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {number} noteNum the general note number to remove
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async deleteExisitingGenNote(id: string, noteNum: number): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike(
// 				"cats/" + encodeURIComponent(id) + "/general-notes/" + encodeURIComponent(noteNum),
// 				{
// 					method: "DELETE",
// 				},
// 			);

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * DELETE /cats/:id/medical-notes/:num removes a medical note for a cat
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {number} noteNum the medical note number to remove
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async deleteExisitingMedNote(id: string, noteNum: number): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike(
// 				"cats/" + encodeURIComponent(id) + "/medical-notes/" + encodeURIComponent(noteNum),
// 				{
// 					method: "DELETE",
// 				},
// 			);

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * GET /cats/attention: retrieves cats needing attention at a given location.
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} location the location to filter cats by
// 	 * @returns {Promise<Result<CatSummary[], string>>} the matching cats, or an error
// 	 *   if the request fails or the response body is malformed
// 	 */
// 	public async getAttentionCats(location: string): Promise<Result<CatSummary[], string>> {
// 		const body = await getJson(this.fetchLike, "cats/attention?location=" + encodeURIComponent(location));

// 		if (body.ok === false) {
// 			return body;
// 		}

// 		return toList(body.value, toCatSummary);
// 	}

// 	/**
// 	 * GET /meds/:med/cats: retrieves cats prescribed a specific medication.
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} medName the medication name to filter cats by
// 	 * @returns {Promise<Result<CatSummary[], string>>} the matching cats, or an error
// 	 *   if the request fails or the response body is malformed
// 	 */
// 	public async getCatsByMed(medName: string): Promise<Result<CatSummary[], string>> {
// 		const body = await getJson(this.fetchLike, "meds/" + encodeURIComponent(medName) + "/cats");

// 		if (body.ok === false) {
// 			return body;
// 		}

// 		return toList(body.value, toCatSummary);
// 	}

// 	/**
// 	 * POST /cats/:id/archive: archives a cat with a reason.
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @param {string} id the cat's ID
// 	 * @param {string} reason the reason for archiving the cat
// 	 * @returns {Promise<Result<void, string>>} success or an error message
// 	 */
// 	public async archiveCatById(id: string, reason: string): Promise<Result<void, string>> {
// 		try {
// 			const response = await this.fetchLike("cats/" + encodeURIComponent(id) + "/archive", {
// 				method: "POST",
// 				headers: { "Content-Type": "application/json" },
// 				body: JSON.stringify(reason),
// 			});

// 			if (response.ok === false) {
// 				const body = await bodyOf(response);
// 				return {
// 					ok: false,
// 					error: failureMessage(response.status, body),
// 				};
// 			}

// 			return { ok: true, value: undefined };
// 		} catch (error) {
// 			return {
// 				ok: false,
// 				error: "could not reach the registry: " + String(error),
// 			};
// 		}
// 	}

// 	/**
// 	 * GET /cats/archived: retrieves all archived cats and their archive reasons.
// 	 *
// 	 * @param {FetchLike} fetchLike the function to send the request with
// 	 * @returns {Promise<Result<ArchivedCat[], string>>} the archived cats,
// 	 *   or an error if the request fails or the response body is malformed
// 	 */
// 	public async getArchivedCats(): Promise<Result<ArchivedCat[], string>> {
// 		const body = await getJson(this.fetchLike, "cats/archived");

// 		if (body.ok === false) {
// 			return body;
// 		}

// 		return toList(body.value, toArchivedCat);
// 	}
// }

// // -------------- The endpoints ------------------------------------------------------------------------

// /**
//  * GET /cats: every cat, in registry order
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @returns {Promise<Result<StationSummary[], string>>} the cats; otherwise getJson's error, or a
//  *   shape error if the body is malformed
//  */
// export async function getCats(fetchLike: FetchLike): Promise<Result<CatSummary[], string>> {
// 	const body = await getJson(fetchLike, "cats");
// 	if (body.ok === false) {
// 		return body;
// 	}
// 	return toList(body.value, toCatSummary);
// }

// /**
//  * GET /cats/:id: a cat in the registry
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cats id
//  * @returns {Promise<Result<CatDetails, string>>} the cat; otherwise getJson's error, or a
//  *   shape error if the body is malformed
//  */
// export async function getACat(fetchLike: FetchLike, id: string): Promise<Result<CatDetails, string>> {
// 	const body = await getJson(fetchLike, "cats/" + encodeURIComponent(id));
// 	if (body.ok === false) {
// 		return body;
// 	}
// 	return toCat(body.value);
// }

// /**
//  * POST /cats adds a new cat to the registry
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {string} name the cat's name
//  * @param {string} location the cat's location
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function addACat(
// 	fetchLike: FetchLike,
// 	id: string,
// 	name: string,
// 	location: string,
// ): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike("cats", {
// 			method: "POST",
// 			headers: { "Content-Type": "application/json" },
// 			body: JSON.stringify({ id: id, name: name, location: location }),
// 		});

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * GET cats/:id/general-notes: a cats general notes
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cats id
//  * @returns {Promise<Result<string[], string>>} the cat's general notes; otherwise getJson's error, or a
//  *   shape error if the body is malformed
//  */
// export async function getGenNotes(fetchLike: FetchLike, id: string): Promise<Result<string[], string>> {
// 	const notes = await getJson(fetchLike, "cats/" + encodeURIComponent(id) + "/general-notes");
// 	if (notes.ok === false) {
// 		return notes;
// 	}

// 	return toNotes(notes.value);
// }

// /**
//  * GET cats/:id/medical-notes: a cats medical notes
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cats id
//  * @returns {Promise<Result<string[], string>>} the cat's medical notes; otherwise getJson's error, or a
//  *   shape error if the body is malformed
//  */
// export async function getMedNotes(fetchLike: FetchLike, id: string): Promise<Result<string[], string>> {
// 	const notes = await getJson(fetchLike, "cats/" + encodeURIComponent(id) + "/medical-notes");
// 	if (notes.ok === false) {
// 		return notes;
// 	}

// 	return toNotes(notes.value);
// }

// /**
//  * PUT /cats/:id/location: updates a cat's location.
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {string} newLocation the new location
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function changeLoc(fetchLike: FetchLike, id: string, newLocation: string): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike("cats/" + encodeURIComponent(id) + "/location", {
// 			method: "PUT",
// 			headers: { "Content-Type": "application/json" },
// 			body: JSON.stringify(newLocation),
// 		});

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * PUT /cats/:id/location: updates a cat's status.
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {string} newStatus the new location
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function changeSts(fetchLike: FetchLike, id: string, newStatus: string): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike("cats/" + encodeURIComponent(id) + "/status", {
// 			method: "PUT",
// 			headers: { "Content-Type": "application/json" },
// 			body: JSON.stringify(newStatus),
// 		});

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * POST /cats/:id/med adds a new medication to a cat
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {string} name the new medications name
//  * @param {number} dosage the new medications dosage
//  * @param {string} instructions the new medications instructions
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function addNewMed(
// 	fetchLike: FetchLike,
// 	id: string,
// 	name: string,
// 	dosage: number,
// 	instructions: string,
// ): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike("cats/" + encodeURIComponent(id) + "/med", {
// 			method: "POST",
// 			headers: { "Content-Type": "application/json" },
// 			body: JSON.stringify({ name: name, dosage: dosage, instructions: instructions }),
// 		});

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * POST /cats/:id/general-notes adds a new general note to a cat
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {string} note the new general note to add
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function addNewGenNote(fetchLike: FetchLike, id: string, note: string): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike("cats/" + encodeURIComponent(id) + "/general-notes", {
// 			method: "POST",
// 			headers: { "Content-Type": "application/json" },
// 			body: JSON.stringify(note),
// 		});

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * POST /cats/:id/medical-notes adds a new medical note to a cat
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {string} note the new medical note to add
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function addNewMedNote(fetchLike: FetchLike, id: string, note: string): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike("cats/" + encodeURIComponent(id) + "/medical-notes", {
// 			method: "POST",
// 			headers: { "Content-Type": "application/json" },
// 			body: JSON.stringify(note),
// 		});

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * DELETE /cats/:id/general-notes/:num removes a general note for a cat
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {number} noteNum the general note number to remove
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function deleteExisitingGenNote(
// 	fetchLike: FetchLike,
// 	id: string,
// 	noteNum: number,
// ): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike(
// 			"cats/" + encodeURIComponent(id) + "/general-notes/" + encodeURIComponent(noteNum),
// 			{
// 				method: "DELETE",
// 			},
// 		);

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * DELETE /cats/:id/medical-notes/:num removes a medical note for a cat
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {number} noteNum the medical note number to remove
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function deleteExisitingMedNote(
// 	fetchLike: FetchLike,
// 	id: string,
// 	noteNum: number,
// ): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike(
// 			"cats/" + encodeURIComponent(id) + "/medical-notes/" + encodeURIComponent(noteNum),
// 			{
// 				method: "DELETE",
// 			},
// 		);

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * GET /cats/attention: retrieves cats needing attention at a given location.
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} location the location to filter cats by
//  * @returns {Promise<Result<CatSummary[], string>>} the matching cats, or an error
//  *   if the request fails or the response body is malformed
//  */
// export async function getAttentionCats(fetchLike: FetchLike, location: string): Promise<Result<CatSummary[], string>> {
// 	const body = await getJson(fetchLike, "cats/attention?location=" + encodeURIComponent(location));

// 	if (body.ok === false) {
// 		return body;
// 	}

// 	return toList(body.value, toCatSummary);
// }

// /**
//  * GET /meds/:med/cats: retrieves cats prescribed a specific medication.
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} medName the medication name to filter cats by
//  * @returns {Promise<Result<CatSummary[], string>>} the matching cats, or an error
//  *   if the request fails or the response body is malformed
//  */
// export async function getCatsByMed(fetchLike: FetchLike, medName: string): Promise<Result<CatSummary[], string>> {
// 	const body = await getJson(fetchLike, "meds/" + encodeURIComponent(medName) + "/cats");

// 	if (body.ok === false) {
// 		return body;
// 	}

// 	return toList(body.value, toCatSummary);
// }

// /**
//  * POST /cats/:id/archive: archives a cat with a reason.
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @param {string} id the cat's ID
//  * @param {string} reason the reason for archiving the cat
//  * @returns {Promise<Result<void, string>>} success or an error message
//  */
// export async function archiveCatById(fetchLike: FetchLike, id: string, reason: string): Promise<Result<void, string>> {
// 	try {
// 		const response = await fetchLike("cats/" + encodeURIComponent(id) + "/archive", {
// 			method: "POST",
// 			headers: { "Content-Type": "application/json" },
// 			body: JSON.stringify(reason),
// 		});

// 		if (response.ok === false) {
// 			const body = await bodyOf(response);
// 			return {
// 				ok: false,
// 				error: failureMessage(response.status, body),
// 			};
// 		}

// 		return { ok: true, value: undefined };
// 	} catch (error) {
// 		return {
// 			ok: false,
// 			error: "could not reach the registry: " + String(error),
// 		};
// 	}
// }

// /**
//  * GET /cats/archived: retrieves all archived cats and their archive reasons.
//  *
//  * @param {FetchLike} fetchLike the function to send the request with
//  * @returns {Promise<Result<ArchivedCat[], string>>} the archived cats,
//  *   or an error if the request fails or the response body is malformed
//  */
// export async function getArchivedCats(fetchLike: FetchLike): Promise<Result<ArchivedCat[], string>> {
// 	const body = await getJson(fetchLike, "cats/archived");

// 	if (body.ok === false) {
// 		return body;
// 	}

// 	return toList(body.value, toArchivedCat);
// }
