import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { Cat } from "../src/cat";
import { Registry } from "../src/Registry";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { type AppService, startService } from "../src/server/service";

let dir: string;
let path: string;

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), "cat-registry-"));
	path = join(dir, "registry.json");
});

afterEach(async () => {
	await rm(dir, { recursive: true, force: true });
});

describe("User story 1", () => {
	test("Success outcome from user story 1 - adding first cat", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		const response = await dispatch(routes, service, "POST", "/cats", {
			id: "CAT-001",
			name: "Ash",
			location: "Carpark",
		});
		expect(response.status).to.equal(201);
		expect(response.body).to.deep.equal({ id: "CAT-001", name: "Ash", location: "Carpark" });
	});

	test("Success outcome from user story 1 - adding third cat", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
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

describe("User story 2", () => {
	test("Success outcome from user story 2 - view all cats in registry", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		const response = await dispatch(routes, service, "GET", "/cats", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([
			new Cat("CAT-001", "Ash", "carpark"),
			new Cat("CAT-002", "Oyen", "carpark"),
			new Cat("CAT-003", "Mimi", "house"),
		]);
	});

	test("Success outcome from user story 2 - view a single cat in registry", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		const response = await dispatch(routes, service, "GET", "/cats/CAT-001", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal(new Cat("CAT-001", "Ash", "carpark"));
	});

	test("Success outcome from user story 2 - viewing an empty registry", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		const response = await dispatch(routes, service, "GET", "/cats", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([]);
	});

	test("Error outcome from user story 2 - looking up a cat that does not exist", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		const response = await dispatch(routes, service, "GET", "/cats/CAT-099", undefined);

		expect(response.status).to.equal(404);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("User Story 3", () => {
	test("Success outcome from user story 3 - changing its status", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		const response = await dispatch(routes, service, "PUT", "/cats/CAT-001/status", "monitor");

		expect(response.status).to.equal(200);
		expect(response.body).to.equal("monitor");
	});

	test("Success outcome from user story 3 - adding a medication", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		const response = await dispatch(routes, service, "POST", "/cats/CAT-001/med", {
			name: "Antibiotic",
			dosage: 2,
			instructions: "with food",
		});

		expect(response.status).to.equal(201);
		expect(response.body).to.deep.equal({ name: "Antibiotic", dosage: 2, instructions: "with food" });
	});

	test("Success outcome from user story 3 - viewing a cat's medications", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addMed("CAT-001", "Antibiotic", 2, "with food");
		service.registry.addMed("CAT-001", "Painkiller", 2, "morning");
		const response = await dispatch(routes, service, "GET", "/cats/CAT-001/meds", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.have.length(2);
	});

	test("Success outcome from user story 3 - see the cats prescribed a medication", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		service.registry.addMed("CAT-001", "Antibiotic", 2, "with food");
		service.registry.addMed("CAT-001", "Painkiller", 2, "morning");
		service.registry.addMed("CAT-002", "Painkiller", 2, "morning");
		service.registry.addMed("CAT-003", "Antibiotic", 3, "with food");
		const response = await dispatch(routes, service, "GET", "/meds/Antibiotic/cats", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.have.length(2);
	});

	test("Success outcome from user story 3 - changing one cats info does not affect others", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		service.registry.addMed("CAT-001", "Antibiotic", 2, "with food");
		service.registry.changeStatus("CAT-001", "monitor");
		service.registry.addMed("CAT-002", "Painkiller", 2, "morning");
		const response = await dispatch(routes, service, "GET", "/cats/CAT-003/meds", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([]);
	});

	test("Error outcome from user story 3 - changing status and adding med to cat not in registry", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "house");
		const response1 = await dispatch(routes, service, "PUT", "/cats/CAT-099/status", "monitor");
		const response2 = await dispatch(routes, service, "POST", "/cats/CAT-099/med", {
			name: "Antibiotic",
			dosage: 2,
			instructions: "with food",
		});

		expect(response1.status).to.equal(404);
		expect(response2.status).to.equal(404);
		expect(response1.body).to.have.property("error").that.is.a("string");
		expect(response2.body).to.have.property("error").that.is.a("string");
	});

	test("Error outcome from user story 3 - adding med with 0 dosage", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		const response = await dispatch(routes, service, "POST", "/cats/CAT-099/med", {
			name: "Antibiotic",
			dosage: 0,
			instructions: "with food",
		});

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("Error outcome from user story 3 - adding med with malformed name", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		const response = await dispatch(routes, service, "POST", "/cats/CAT-099/med", {
			name: "",
			dosage: 2,
			instructions: "with food",
		});

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("Error outcome from user story 3 - adding med with malformed instructions", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		const response = await dispatch(routes, service, "POST", "/cats/CAT-099/med", {
			name: "Antibiotic",
			dosage: 2,
			instructions: "",
		});

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("Error outcome from user story 3 - adding duplicate medication", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addMed("CAT-001", "Antibiotic", 2, "with food");
		const response = await dispatch(routes, service, "POST", "/cats/CAT-001/med", {
			name: "Antibiotic",
			dosage: 3,
			instructions: "morning, afternoon, evening",
		});

		expect(response.status).to.equal(409);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("User story 4", () => {
	test("Success outcome from user story 4 - 2 of 3 cats need attention", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "carpark");
		service.registry.changeStatus("CAT-001", "monitor");
		service.registry.changeStatus("CAT-002", "needs-vet");
		const response = await dispatch(routes, service, "GET", "/cats/attention?location=carpark", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.have.length(2);
	});

	test("Success outcome from user story 4 - all cats healthy", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "carpark");
		const response = await dispatch(routes, service, "GET", "/cats/attention?location=carpark", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([]);
	});

	test("Success outcome from user story 4 - all cats need attention", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "carpark");
		service.registry.changeStatus("CAT-001", "monitor");
		service.registry.changeStatus("CAT-002", "needs-vet");
		service.registry.changeStatus("CAT-003", "needs-vet");
		const response = await dispatch(routes, service, "GET", "/cats/attention?location=carpark", undefined);

		expect(response.status).to.equal(200);
		expect(response.body).to.have.length(3);
	});

	test("Success outcome from user story 4 - health status change for cat", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "carpark");
		const response1 = await dispatch(routes, service, "GET", "/cats/attention?location=carpark", undefined);

		expect(response1.status).to.equal(200);
		expect(response1.body).to.have.length(0);

		service.registry.changeStatus("CAT-001", "monitor");
		const response2 = await dispatch(routes, service, "GET", "/cats/attention?location=carpark", undefined);

		expect(response2.status).to.equal(200);
		expect(response2.body).to.have.length(1);
	});

	test("Error outcome from user story 4 - empty location", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.changeStatus("CAT-001", "monitor");
		const response = await dispatch(routes, service, "GET", "/cats/attention?location=", undefined);

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("User story 5 & 6 - Persistence", () => {
	test("Success outcome - Saving file and reloading it", async () => {
		const service: AppService = {
			registry: new Registry(),
			path: path,
		};

		await dispatch(routes, service, "POST", "/cats", {
			id: "CAT-001",
			name: "Ash",
			location: "Carpark",
		});

		await dispatch(routes, service, "POST", "/cats", {
			id: "CAT-002",
			name: "Oyen",
			location: "Carpark",
		});

		await dispatch(routes, service, "PUT", "/cats/CAT-001/status", "monitor");

		await dispatch(routes, service, "POST", "/cats/CAT-001/med", {
			name: "Antibiotic",
			dosage: 2,
			instructions: "with food",
		});

		const restarted = await startService(path);

		const ash = new Cat("CAT-001", "Ash", "Carpark");
		ash.changeHealthStatus("monitor");
		ash.addMed("Antibiotic", 2, "with food");

		const oyen = new Cat("CAT-002", "Oyen", "Carpark");

		expect(restarted.registry.getAllCats()).to.deep.equal([ash, oyen]);
	});

	test("Success outcome - empty registry when no saved data exists", async () => {
		const service: AppService = { registry: new Registry(), path: path };
		service.registry.addCat("CAT-001", "Ash", "carpark");
		service.registry.addCat("CAT-002", "Oyen", "carpark");
		service.registry.addCat("CAT-003", "Mimi", "carpark");

		const restarted = await startService(path);

		expect(restarted.registry.getAllCats()).to.deep.equal([]);
	});

	test("Error outcome - failed save", async () => {
		const fakeDir = join(dir, "blocker");
		await writeFile(fakeDir, "I am a file");
		const badPath = join(fakeDir, "registry.json");

		const service: AppService = { registry: new Registry(), path: badPath };
		const response = await dispatch(routes, service, "POST", "/cats", {
			id: "CAT-001",
			name: "Ash",
			location: "Carpark",
		});

		expect(response.status).to.equal(500);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("Error outcome - saved cat has invalid data", async () => {
    const invalidData = [
        {
            id: "CAT-001",
            name: "",
            location: "Carpark",
            healthStatus: "healthy",
            meds: [],
        },
    ];
    await writeFile(path, JSON.stringify(invalidData));

    let threw = false;

    try {
        await startService(path);
    } catch {
        threw = true;
    }

    expect(threw).to.equal(true);
});

test("Error outcome - saved cat has duplicate medications", async () => {
    const invalidData = [
        {
            id: "CAT-001",
            name: "Ash",
            location: "Carpark",
            healthStatus: "monitor",
            meds: [
                {
                    name: "Antibiotic",
                    dosage: 2,
                    instructions: "with food",
                },
                {
                    name: "Antibiotic",
                    dosage: 1,
                    instructions: "in the morning",
                },
            ],
        },
    ];

    await writeFile(path, JSON.stringify(invalidData));

    let threw = false;

    try {
        await startService(path);
    } catch {
        threw = true;
    }

    expect(threw).to.equal(true);
});

	test("Error outcome user story 6 - loading invalid JSON", async () => {
		await writeFile(path, "this is not valid json");

		let threw = false;

		try {
			await startService(path);
		} catch {
			threw = true;
		}

		expect(threw).to.equal(true);
	});
}); 
