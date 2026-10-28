import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { Registry } from "../src/Registry";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import type { AppService } from "../src/server/service";

let dir: string;
let path: string;

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), "cat-registry-"));
	path = join(dir, "registry.json");
});

afterEach(async () => {
	await rm(dir, { recursive: true, force: true });
});

describe("POST /cats", () => {
	test("Success outcome from user story 1", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		const response = await dispatch(routes, service, "POST", "/cats", {
			id: "CAT-001",
			name: "Ash",
			location: "Carpark",
		});
		expect(response.status).to.equal(201);
		expect(response.body).to.deep.equal({ id: "CAT-001", name: "Ash", location: "Carpark" });
	});

	test("Error outcome from user story 1 - duplicate cat not allowed", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "Carpark");
		const response = await dispatch(routes, service, "POST", "/cats", {
			id: "CAT-001",
			name: "Ash",
			location: "Carpark",
		});
		expect(response.status).to.equal(409);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("Error outcome from user story 1 - malformed input", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		const response = await dispatch(routes, service, "POST", "/cats", { id: "", name: "Ash", location: "Carpark" });
		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});
 