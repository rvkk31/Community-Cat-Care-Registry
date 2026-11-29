import {
	addCat,
	addGenNote,
	addMed,
	addMedNote,
	archiveCat,
	catsNeedingAttention,
	changeLocation,
	changeStatus,
	getAllCats,
	getArchivedCats,
	getCat,
	getMed,
	getMedArray,
	prescribedMed,
	removeGenNote,
	removeMed,
	removeMedNote,
	showGenNotes,
	showMedNotes,
} from "../handlers";
import { type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import type { AppService } from "./service";

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "GET", pattern: "/cats", handler: getAllCats },
	{ method: "GET", pattern: "/cats/search/attention", handler: catsNeedingAttention },
	{ method: "GET", pattern: "/cats/archive/list", handler: getArchivedCats },
	{ method: "GET", pattern: "/cats/:id", handler: getCat },
	{ method: "POST", pattern: "/cats", handler: addCat },
	{ method: "PUT", pattern: "/cats/:id/status", handler: changeStatus },
	{ method: "PUT", pattern: "/cats/:id/location", handler: changeLocation },
	{ method: "GET", pattern: "/cats/:id/meds/:med", handler: getMed },
	{ method: "POST", pattern: "/cats/:id/med", handler: addMed },
	{ method: "DELETE", pattern: "/cats/:id/meds/:med", handler: removeMed },
	{ method: "GET", pattern: "/cats/:id/meds", handler: getMedArray },
	{ method: "GET", pattern: "/meds/:med/cats", handler: prescribedMed },
	{ method: "POST", pattern: "/cats/:id/general-notes", handler: addGenNote },
	{ method: "POST", pattern: "/cats/:id/medical-notes", handler: addMedNote },
	{ method: "DELETE", pattern: "/cats/:id/general-notes/:num", handler: removeGenNote },
	{ method: "DELETE", pattern: "/cats/:id/medical-notes/:num", handler: removeMedNote },
	{ method: "GET", pattern: "/cats/:id/general-notes", handler: showGenNotes },
	{ method: "GET", pattern: "/cats/:id/medical-notes", handler: showMedNotes },
	{ method: "POST", pattern: "/cats/:id/archive", handler: archiveCat },
];

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
export function getHealth(_request: HttpRequest, _service: AppService): HttpResponse {
	return respond(200, { ok: true });
}
