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


describe("User story 7 - Caregiver Visit Notes", () => {
    test("Success outcome 1 - adding a general visit note", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", "Fed the cat"
        );

        expect(response.status).to.equal(201);
        expect(response.body).to.equal("Fed the cat");
        expect(service.registry.showGenNotes("CAT-001")).to.deep.equal(["1. Fed the cat"]);
    });

    test("Success outcome 1 - adding a medical visit note", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/medical-notes", "Applied wound dressing"
        );

        expect(response.status).to.equal(201);
        expect(response.body).to.equal("Applied wound dressing");
        expect(service.registry.showMedNotes("CAT-001")).to.deep.equal([
            "1. Applied wound dressing",
        ]);
    });

    test("Success outcome 2 - adding another note does not overwrite previous notes", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response1 = await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", "Fed the cat"
        );
        const response2 = await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", "Refilled water"
        );

        expect(response1.status).to.equal(201);
        expect(response2.status).to.equal(201);
        expect(service.registry.showGenNotes("CAT-001")).to.deep.equal([
            "2. Refilled water",
            "1. Fed the cat",
        ]);
    });

    test("Success outcome 3 - viewing general notes in reverse chronological order", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addGenNote("CAT-001", "Fed the cat");
        service.registry.addGenNote("CAT-001", "Refilled water");
        service.registry.addGenNote("CAT-001", "Checked appetite");

        const response = await dispatch(
            routes, service, "GET", "/cats/CAT-001/general-notes", undefined
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([
            "3. Checked appetite",
            "2. Refilled water",
            "1. Fed the cat",
        ]);
    });

    test("Success outcome 3 - viewing medical notes in reverse chronological order", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addMedNote("CAT-001", "Gave medication");
        service.registry.addMedNote("CAT-001", "Checked wound");

        const response = await dispatch(
            routes, service, "GET", "/cats/CAT-001/medical-notes", undefined
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([
            "2. Checked wound",
            "1. Gave medication",
        ]);
    });

    test("Success outcome 4 - deleting a specific general note without affecting others", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addGenNote("CAT-001", "Fed the cat");
        service.registry.addGenNote("CAT-001", "Refilled water");
        service.registry.addGenNote("CAT-001", "Checked appetite");

        const response = await dispatch(
            routes, service, "DELETE", "/cats/CAT-001/general-notes/2", undefined
        );

        expect(response.status).to.equal(200);

        const notes = await dispatch(
            routes, service, "GET", "/cats/CAT-001/general-notes", undefined
        );

        expect(notes.body).to.deep.equal([
            "2. Checked appetite",
            "1. Fed the cat",
        ]);
    });

    test("Success outcome 4 - deleting a medical note does not affect general notes", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addGenNote("CAT-001", "Fed the cat");
        service.registry.addMedNote("CAT-001", "Gave medication");
        service.registry.addMedNote("CAT-001", "Checked wound");

        const response = await dispatch(
            routes, service, "DELETE", "/cats/CAT-001/medical-notes/1", undefined
        );

        expect(response.status).to.equal(200);
        expect(service.registry.showMedNotes("CAT-001")).to.deep.equal([
            "1. Checked wound",
        ]);
        expect(service.registry.showGenNotes("CAT-001")).to.deep.equal([
            "1. Fed the cat",
        ]);
    });

    test("Error outcome 1 - adding a general note to a nonexistent cat", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-099/general-notes", "Fed the cat"
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.showGenNotes("CAT-001")).to.deep.equal([]);
    });

    test("Error outcome 1 - adding a medical note to a nonexistent cat", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-099/medical-notes", "Gave medication"
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.showMedNotes("CAT-001")).to.deep.equal([]);
    });

    test("Error outcome 2 - deleting a nonexistent general note leaves notes unchanged", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addGenNote("CAT-001", "Fed the cat");
        service.registry.addGenNote("CAT-001", "Refilled water");

        const response = await dispatch(
            routes, service, "DELETE", "/cats/CAT-001/general-notes/5", undefined
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.showGenNotes("CAT-001")).to.deep.equal([
            "2. Refilled water",
            "1. Fed the cat",
        ]);
    });

    test("Error outcome 2 - deleting a nonexistent medical note leaves notes unchanged", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addMedNote("CAT-001", "Gave medication");

        const response = await dispatch(
            routes, service, "DELETE", "/cats/CAT-001/medical-notes/5", undefined
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.showMedNotes("CAT-001")).to.deep.equal([
            "1. Gave medication",
        ]);
    });

    test("Error outcome - adding a note with invalid input", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", 123
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.showGenNotes("CAT-001")).to.deep.equal([]);
    });

    test("Error outcome - deleting a note using an invalid note number", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addGenNote("CAT-001", "Fed the cat");

        const response = await dispatch(
            routes, service, "DELETE", "/cats/CAT-001/general-notes/abc", undefined
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.showGenNotes("CAT-001")).to.deep.equal([
            "1. Fed the cat",
        ]);
    });

    test("Success outcome - general and medical notes persist after restarting", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", "Fed the cat"
        );
        await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", "Refilled water"
        );
        await dispatch(
            routes, service, "POST", "/cats/CAT-001/medical-notes", "Checked wound"
        );

        const restarted = await startService(path);

        const generalResponse = await dispatch(
            routes, restarted, "GET", "/cats/CAT-001/general-notes", undefined
        );
        const medicalResponse = await dispatch(
            routes, restarted, "GET", "/cats/CAT-001/medical-notes", undefined
        );

        expect(generalResponse.status).to.equal(200);
        expect(generalResponse.body).to.deep.equal([
            "2. Refilled water",
            "1. Fed the cat",
        ]);
        expect(medicalResponse.status).to.equal(200);
        expect(medicalResponse.body).to.deep.equal([
            "1. Checked wound",
        ]);
    });

    test("Success outcome - deleted notes remain deleted after restarting", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", "Fed the cat"
        );
        await dispatch(
            routes, service, "POST", "/cats/CAT-001/general-notes", "Refilled water"
        );
        await dispatch(
            routes, service, "DELETE", "/cats/CAT-001/general-notes/1", undefined
        );

        const restarted = await startService(path);

        expect(restarted.registry.showGenNotes("CAT-001")).to.deep.equal([
            "1. Refilled water",
        ]);
    });
});


describe("User story 8 - Archiving Cats", () => {
    test("Success outcome 1 - archiving an existing cat", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", "Adopted"
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.equal("CAT-001");
        expect(service.registry.getArchivedCats()).to.deep.equal([
            { cat: new Cat("CAT-001", "Ash", "carpark"), reason: "Adopted" },
        ]);
    });

    test("Success outcome 2 - archived cat is removed from active registry", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addCat("CAT-002", "Oyen", "house");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", "Adopted"
        );

        expect(response.status).to.equal(200);
        expect(service.registry.getAllCats()).to.deep.equal([
            new Cat("CAT-002", "Oyen", "house"),
        ]);
    });

    test("Success outcome 3 - viewing archived cats with their reasons", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addCat("CAT-002", "Oyen", "house");

        await dispatch(routes, service, "POST", "/cats/CAT-001/archive", "Adopted");
        await dispatch(routes, service, "POST", "/cats/CAT-002/archive", "Relocated");

        const response = await dispatch(
            routes, service, "GET", "/cats/archived", undefined
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([
            { cat: new Cat("CAT-001", "Ash", "carpark"), reason: "Adopted" },
            { cat: new Cat("CAT-002", "Oyen", "house"), reason: "Relocated" },
        ]);
    });

    test("Success outcome 4 - viewing an empty archive", async () => {
        const service: AppService = { registry: new Registry(), path: path };

        const response = await dispatch(
            routes, service, "GET", "/cats/archived", undefined
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([]);
    });

    test("Success outcome 5 - archived cat retains its status, medications and notes", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.changeStatus("CAT-001", "monitor");
        service.registry.addMed("CAT-001", "Antibiotic", 2, "with food");
        service.registry.addGenNote("CAT-001", "Fed the cat");
        service.registry.addMedNote("CAT-001", "Checked wound");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", "Adopted"
        );

        const archivedCat = service.registry.getArchivedCats()[0].cat;

        expect(response.status).to.equal(200);
        expect(archivedCat.getHealthStatus()).to.equal("monitor");
        expect(archivedCat.getMedArray()).to.have.length(1);
        expect(archivedCat.getGenNotes()).to.deep.equal(["1. Fed the cat"]);
        expect(archivedCat.getMedNotes()).to.deep.equal(["1. Checked wound"]);
    });

    test("Error outcome 1 - archiving a cat that does not exist", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-099/archive", "Adopted"
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.getArchivedCats()).to.deep.equal([]);
        expect(service.registry.getAllCats()).to.have.length(1);
    });

    test("Error outcome 2 - archiving with an empty reason", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", ""
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.getArchivedCats()).to.deep.equal([]);
        expect(service.registry.getAllCats()).to.have.length(1);
    });

    test("Error outcome 2 - archiving with a whitespace-only reason", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", "   "
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.getArchivedCats()).to.deep.equal([]);
        expect(service.registry.getAllCats()).to.have.length(1);
    });

    test("Error outcome 3 - archiving an already archived cat", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        await dispatch(routes, service, "POST", "/cats/CAT-001/archive", "Adopted");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", "Relocated"
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.registry.getArchivedCats()).to.have.length(1);
        expect(service.registry.getArchivedCats()[0].reason).to.equal("Adopted");
    });

    test("Success outcome 6 - archived cats persist after restarting", async () => {
        const service: AppService = { registry: new Registry(), path: path };
        service.registry.addCat("CAT-001", "Ash", "carpark");
        service.registry.addCat("CAT-002", "Oyen", "house");
        service.registry.changeStatus("CAT-001", "monitor");
        service.registry.addMed("CAT-001", "Antibiotic", 2, "with food");
        service.registry.addGenNote("CAT-001", "Fed the cat");
        service.registry.addMedNote("CAT-001", "Checked wound");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", "Adopted"
        );

        expect(response.status).to.equal(200);

        const restarted = await startService(path);

        const archiveResponse = await dispatch(
            routes, restarted, "GET", "/cats/archived", undefined
        );

        expect(archiveResponse.status).to.equal(200);
        expect(archiveResponse.body).to.have.length(1);

        expect(restarted.registry.getAllCats()).to.deep.equal([
            new Cat("CAT-002", "Oyen", "house"),
        ]);

        const archivedCat = restarted.registry.getArchivedCats()[0];

        expect(archivedCat.reason).to.equal("Adopted");
        expect(archivedCat.cat.getId()).to.equal("CAT-001");
        expect(archivedCat.cat.getHealthStatus()).to.equal("monitor");
        expect(archivedCat.cat.getMedArray()).to.have.length(1);
        expect(archivedCat.cat.getGenNotes()).to.deep.equal(["1. Fed the cat"]);
        expect(archivedCat.cat.getMedNotes()).to.deep.equal(["1. Checked wound"]);
    });

    test("Error outcome 4 - failed save when archiving", async () => {
        const fakeDir = join(dir, "blocker");
        await writeFile(fakeDir, "I am a file");
        const badPath = join(fakeDir, "registry.json");

        const service: AppService = { registry: new Registry(), path: badPath };
        service.registry.addCat("CAT-001", "Ash", "carpark");

        const response = await dispatch(
            routes, service, "POST", "/cats/CAT-001/archive", "Adopted"
        );

        expect(response.status).to.equal(500);
        expect(response.body).to.have.property("error").that.is.a("string");
    });
});


