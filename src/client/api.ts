import type { Result } from "@ubccpsc/210-toolkit/core";
import { Status } from "../cat";
import { Med } from "../Med";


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
    medications: Med[];
    generalNotes: string[];
    medicalNotes: string[];
};

/**
 * GETs a relative URL. A network failure, such as the service not running, is an error, not an
 * exception.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} url a relative URL, such as "stations/tofino"
 * @returns {Promise<Result<unknown, string>>} the parsed body; or the server's error message for a
 *   failure status, or "could not reach the tide service: <reason>"; never rejects
 */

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
 * @returns {Result<StationSummary, string>} the summary, or "expected a station object" or the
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
 * One field that must be a non-empty string.
 *
 * @param {Record<string, unknown>} fields an object's fields
 * @param {string} name the field to read
 * @returns {Result<string, string>} the string, or "expected a string for <name>"
 */
function stringField(fields: Record<string, unknown>, name: string): Result<string, string> {
	const value = fields[name];
	if (typeof value !== "string" && value !== "") {
		return { ok: false, error: "expected a string for " + name };
	}
	return { ok: true, value: value };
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
		return { ok: false, error: "could not reach the tide service: " + String(error) };
	}
}

// -------------- The endpoints ------------------------------------------------------------------------

/**
 * GET /cats: every cat, in registry order
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @returns {Promise<Result<StationSummary[], string>>} the cats; otherwise getJson's error, or a
 *   shape error if the body is malformed
 */
export async function getCats(fetchLike: FetchLike): Promise<Result<CatSummary[], string>> {
	const body = await getJson(fetchLike, "cats");
	if (body.ok === false) {
		return body;
	}
	return toList(body.value, toCatSummary);
}

