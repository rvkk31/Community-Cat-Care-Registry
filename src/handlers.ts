import { HttpRequest, HttpResponse, respond, fail } from "./server/framework/router";
import { AppService } from "./server/service";
import { parseCat, statusValid, isString, parseMed } from "./validate";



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
    }
    catch (error) {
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
export function addCat(request: HttpRequest, service: AppService): HttpResponse {
    let parsedCat;
    try {
        parsedCat = parseCat(request.body); 
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(400, error.message);
        }
        return fail(500, "Unexpected server error"); 
    }

    try {
        service.registry.addCat(parsedCat.id, parsedCat.name, parsedCat.location);
        return respond(201, parsedCat);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(409, error.message);
        }
        return fail(500, "Unexpected server error"); 
    }
}

/**
 * Changes health status of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered id and status are valid, 400 if malformed id or status, 
 * 404 if cat does not exist in registry
 */
export function changeStatus(request: HttpRequest, service: AppService): HttpResponse {
    let parsedStatus;

    try {
         parsedStatus = statusValid(request.body);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(400, error.message);
        }
        return fail(500, "Unexpected server error"); 
    }

    try {
        service.registry.changeStatus(request.params.id, parsedStatus);
        return respond (200, parsedStatus);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(404, error.message);
        }
        return fail(500, "Unexpected server error");
    }
}

/**
 * Changes location of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered location is valid, 400 if malformed location, 
 * 404 if cat does not exist in registry
 */
export function changeLocation(request: HttpRequest, service: AppService): HttpResponse {
    let parsedLocation;

    try {
         parsedLocation = isString(request.body, "Location");
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(400, error.message);
        }
        return fail(500, "Unexpected server error"); 
    }

    try {
        service.registry.changeLocation(request.params.id, parsedLocation);
        return respond (200, parsedLocation);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(404, error.message);
        }
        return fail(500, "Unexpected server error");
    }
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
        return respond (200, med);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(404, error.message);
        }
       return fail(500, "Unexpected server error"); 
    }
}

/**
 * Adds medication of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered med name, dosage, instructions are valid, 400 med name is not a string, dosage <= 0, or instructions not a string 
 * 404 if cat does not exist in registry, 409 if medication already exists in the med array of cat
 */
export function addMed(request: HttpRequest, service: AppService): HttpResponse {
    let parsedMed;

    try {
         parsedMed = parseMed(request.body);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(400, error.message);
        }
        return fail(500, "Unexpected server error"); 
    }

    try {
        service.registry.getCat(request.params.id);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(404, error.message);
        }
       return fail(500, "Unexpected server error"); 
    }

    try {
        service.registry.addMed(request.params.id, parsedMed.name, parsedMed.dosage, parsedMed.instructions);
        return respond (201, parsedMed);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(409, error.message);
        }
        return fail(500, "Unexpected server error");
    }
}

/**
 * Removes a medication of a cat in the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns {HttpResponse} 200 if entered med name exists in the cats med array, 400 if med name is not a string, 
 * 404 if cat does not exist in registry
 */
export function removeMed(request: HttpRequest, service: AppService): HttpResponse {
    try {
        service.registry.removeMed(request.params.id, request.params.med);
        return respond (200, request.params.med);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(404, error.message);
        }
        return fail(500, "Unexpected server error");
    }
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
    }
    catch (error) {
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
    try {
        const catsAttention = service.registry.catsNeedingAttention(request.params.location);
        return respond(200, catsAttention);
    }
    catch (error) {
        if (error instanceof Error) {
            return fail(400, error.message);
        }
        return fail(500, "Unexpected server error");
    }
}


