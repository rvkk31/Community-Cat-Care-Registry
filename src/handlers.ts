import { parse } from "node:path";
import { HttpRequest, HttpResponse, respond, fail } from "./server/framework/router";
import { AppService } from "./server/service";
import { parseCat } from "./validate";



/**
 * Gets all cats from the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns 200 with list of cats. the list can be empty
 */
export function getAllCats(_request: HttpRequest, service: AppService): HttpResponse {
    const cats = service.registry.getAllCats();

    return respond(200, cats);
} 

/**
 * Get a single cat from the registry
 * @param request the HttpRequest
 * @param service the App service
 * @returns 200 with the cat if the cat exists in the registry, 404 if cat does not exist in registry,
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
 * Adds a sincle cat to the registry
 * @param request the HttpRequest
 * @param service the AppService
 * @returns 201 if valid cat info is posted, 400 if malformed cat info, 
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

