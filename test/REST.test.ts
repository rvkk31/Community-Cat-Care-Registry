import { describe, expect, test } from "vitest";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import type { AppService } from "../src/server/service";
import { Registry } from "../src/Registry";

describe("POST /cats", () => {
	test("Success outcome from user story 1", async () => {
		const service: AppService = { registry: new Registry() };
		const response = await dispatch(routes, service, "POST", "/cats", { id: "CAT-001", name: "Ash", location: "Carpark" });
		expect(response.status).to.equal(201);
		expect(response.body).to.deep.equal({ id: "CAT-001", name: "Ash", location: "Carpark" });
	});

	test("Error outcome from user story 1 - duplicate cat not allowed", async () => {
		const service: AppService = { registry: new Registry()  };
        service.registry.addCat("CAT-001", "Ash", "Carpark");
		const response = await dispatch(routes, service, "POST", "/cats", { id: "CAT-001", name: "Ash", location: "Carpark" });
		expect(response.status).to.equal(409);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

    test("Error outcome from user story 1 - malformed input", async () => {
		const service: AppService = { registry: new Registry()  };
		const response = await dispatch(routes, service, "POST", "/cats", { id: "", name: "Ash", location: "Carpark" });
		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

