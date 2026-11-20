import { fail, HttpRequest, HttpResponse, respond } from "./server/framework/router";
import { saveRegistry } from "./server/persistence";
import { AppService } from "./server/service";
import { isString, parseCat, parseMed, statusValid } from "./validate";

/**
 * Gets all cats from the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 with list of cats. the list can be empty
 */
export function getAllCats(_request: HttpRequest, service: AppService): HttpResponse {
	const cats = service.registry.getAllCats();

	return respond(200, cats);
}

/**
 * Get a single cat from the registry
 * @param request the HttpRequest
 * @param service the App service
 * @returns {HttpResponse} 200 with the cat if the cat exists in the registry, 404 if cat does not exist in registry,
 * 500 if server error
 */
export function getCat(request: HttpRequest, service: AppService): HttpResponse {
	try {
		const cat = service.registry.getCat(request.params.id);
		return respond(200, cat);
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}
}

/**
 * Adds a single cat to the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 201 if valid cat info is posted, 400 if malformed cat info,
 * 409 if cat to be added already exists in registry
 */
export async function addCat(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	let parsedCat;
	try {
		parsedCat = parseCat(request.body);
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	try {
		service.registry.addCat(parsedCat.id, parsedCat.name, parsedCat.location);
	} catch (error) {
		if (error instanceof Error) {
			return fail(409, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	const saved = await saveRegistry(service.registry, service.path);
	if (!saved.ok) {
		return fail(500, saved.error);
	}
	return respond(201, parsedCat);
}

/**
 * Changes health status of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered id and status are valid, 400 if malformed id or status,
 * 404 if cat does not exist in registry
 */
export async function changeStatus(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	let parsedStatus;
	try {
		parsedStatus = statusValid(request.body);
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	try {
		service.registry.changeStatus(request.params.id, parsedStatus);
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	const saved = await saveRegistry(service.registry, service.path);
	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(200, parsedStatus);
}

/**
 * Changes location of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered location is valid, 400 if malformed location,
 * 404 if cat does not exist in registry
 */
export async function changeLocation(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	let parsedLocation;
	try {
		parsedLocation = isString(request.body, "Location");
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	try {
		service.registry.changeLocation(request.params.id, parsedLocation);
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	const saved = await saveRegistry(service.registry, service.path);
	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(200, parsedLocation);
}

/**
 * Get medication of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered med name is valid,
 * 404 if cat does not exist in registry
 */
export function getMed(request: HttpRequest, service: AppService): HttpResponse {
	try {
		const med = service.registry.getMed(request.params.id, request.params.med);
		return respond(200, med);
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}
}

/**
 * Adds medication to a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 201 if entered med name, dosage, instructions are valid, 400 med name is not a string, dosage <= 0, or instructions not a string
 * 404 if cat does not exist in registry, 409 if medication already exists in the med array of cat
 */
export async function addMed(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	let parsedMed;
	try {
		parsedMed = parseMed(request.body);
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	try {
		service.registry.getCat(request.params.id);
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	try {
		service.registry.addMed(request.params.id, parsedMed.name, parsedMed.dosage, parsedMed.instructions);
	} catch (error) {
		if (error instanceof Error) {
			return fail(409, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	const saved = await saveRegistry(service.registry, service.path);
	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(201, parsedMed);
}

/**
 * Removes a medication of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered med name exists in the cats med array,
 * 404 if cat does not exist in registry
 */
export async function removeMed(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	try {
		service.registry.removeMed(request.params.id, request.params.med);
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	const saved = await saveRegistry(service.registry, service.path);
	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(200, request.params.med);
}

/**
 * Gives the medication array of a specific cat
 * @param _request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 with the medication array of the cat, 404 if cat does not exist
 */
export function getMedArray(request: HttpRequest, service: AppService): HttpResponse {
	try {
		const medArray = service.registry.getMedArray(request.params.id);
		return respond(200, medArray);
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}
}

/**
 * Gets all cats prescribed a medication from the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 with list of cats. the list can be empty
 */
export function prescribedMed(request: HttpRequest, service: AppService): HttpResponse {
	const cats = service.registry.prescribedMed(request.params.med);
	return respond(200, cats);
}

/**
 * Gets all cats in registry with health status monitor or needs-vet at a location
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 with list of cats. the list can be empty. 400 if location is an empty string
 */
export function catsNeedingAttention(request: HttpRequest, service: AppService): HttpResponse {
	if (request.query.location !== undefined && request.query.location !== "") {
		const catsAttention = service.registry.catsNeedingAttention(request.query.location);
		return respond(200, catsAttention);
	}
	return fail(400, "location cannot be empty");
}

/**
 * Adds a general note to a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 201 if entered note is string, 400 if note is not a string,
 * 404 if cat does not exist in registry
 */
export async function addGenNote(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	let parseNote = "";
	try {
		parseNote = isString(request.body, "General Note");
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(500, "Unexpected server error");
	}
	try {
		service.registry.addGenNote(request.params.id, parseNote)
	} catch (error) {
		if (error instanceof Error) {
			return fail(404, error.message);
		}
		return fail(500, "Unexpected server error");
	}

	const saved = await saveRegistry(service.registry, service.path);
	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(201, parseNote); 
}

