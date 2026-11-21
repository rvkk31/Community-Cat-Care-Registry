import { describe, expect, test } from "vitest";
import { Cat, type Status } from "../src/cat";
import { Med } from "../src/Med";
import { Registry } from "../src/Registry";

describe("Success and Error outcomes from User Story 1", () => {
	test("Error outcome 1 - Testing the collection invariant - No duplicate cat-ids allowed in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => newRegistry.addCat("CAT-002", "Mimi", "first-floor-carpark")).to.throw(
			"Cat with this id already exists in registry",
		);
	});

	test("Error outcome 1 - Testing the collection invariant - Registry unchanged after trying to add duplicate id cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => newRegistry.addCat("CAT-002", "Mimi", "first-floor-carpark")).to.throw(
			"Cat with this id already exists in registry",
		);

		expect(newRegistry.getAllCats()).to.deep.equal([
			new Cat("CAT-001", "Ash", "first-floor-carpark"),
			new Cat("CAT-002", "Oyen", "second-floor-carpark"),
		]);
	});

	test("Error outcome 2 - Registry will not accept cat with empty id", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => newRegistry.addCat("", "Mimi", "first-floor-carpark")).to.throw(
			"id, name, and location cannot be empty",
		);
	});

	test("Error outcome 2 - Registry unchanged after trying to add cat with empty id", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => newRegistry.addCat("", "Mimi", "first-floor-carpark")).to.throw(
			"id, name, and location cannot be empty",
		);

		expect(newRegistry.getAllCats()).to.deep.equal([
			new Cat("CAT-001", "Ash", "first-floor-carpark"),
			new Cat("CAT-002", "Oyen", "second-floor-carpark"),
		]);
	});

	test("Error outcome 2 - Registry will not accept cat with empty name", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => newRegistry.addCat("CAT-003", "", "first-floor-carpark")).to.throw(
			"id, name, and location cannot be empty",
		);
	});

	test("Error outcome 2 - Registry will not accept cat with empty location", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => newRegistry.addCat("CAT-003", "Mimi", "")).to.throw("id, name, and location cannot be empty");
	});

	test("Success outcome 1 - Testing the collection invariant - duplicate cats names with unique ids allowed", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => newRegistry.addCat("CAT-003", "Ash", "first-floor-carpark")).not.to.throw();
	});

	test("Success outcome 2 - Adding 3 cats with valid id, name, location", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(newRegistry.getAllCats()).to.deep.equal([
			new Cat("CAT-001", "Ash", "first-floor-carpark"),
			new Cat("CAT-002", "Oyen", "second-floor-carpark"),
			new Cat("CAT-003", "Mimi", "first-floor-carpark"),
		]);
	});
});

describe("Success and error outcomes form User story 2", () => {
	test("Error outcome 1 - Trying to view a cat that does not exist in registry", () => {
		const newRegistry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(() => newRegistry.getCat("CAT-099")).throw("Cat with this id does not exist in the registry");
	});

	test("Success outcome 1 - Viewing all cats in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(newRegistry.getAllCats()).to.deep.equal([
			new Cat("CAT-001", "Ash", "first-floor-carpark"),
			new Cat("CAT-002", "Oyen", "second-floor-carpark"),
			new Cat("CAT-003", "Mimi", "first-floor-carpark"),
		]);
	});

	test("Success outcome 2 - Trying to view CAT-002, that exists in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(newRegistry.getCat("CAT-002")).to.deep.equal(new Cat("CAT-002", "Oyen", "second-floor-carpark"));
	});

	test("Success outcome 3 - Trying to view cats in a new registry gets back an empty array", () => {
		const newRegistry: Registry = new Registry();

		expect(newRegistry.getAllCats()).toEqual([]);
	});
});

describe("Success and Error outcomes from user story 3", () => {
	test("Error outcome 1 - trying to update healthStatus of cat which does not exist in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(() => newRegistry.changeStatus("CAT-099", "monitor")).to.throw(
			"Cat with this id does not exist in the registry",
		);
	});

	test("Error outcome 1 - trying to update medications of cat which does not exist in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(() => newRegistry.addMed("CAT-099", "Antibiotic", 2, "Taken with food")).to.throw(
			"Cat with this id does not exist in the registry",
		);
	});

	test("Error outcome 2 - trying to add a medication with dosage = 0", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(() => newRegistry.addMed("CAT-003", "Antibiotic", 0, "Taken with food")).to.throw(
			"Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		);
		expect(newRegistry.getCat("CAT-003").getMedArray()).to.deep.equal([]);
	});

	test("Error outcome 2 - trying to add a medication with dosage < 0", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(() => newRegistry.addMed("CAT-003", "Antibiotic", -1, "Taken with food")).to.throw(
			"Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		);
		expect(newRegistry.getCat("CAT-003").getMedArray()).to.deep.equal([]);
	});

	test("Error outcome 2 - trying to add a medication with no name", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(() => newRegistry.addMed("CAT-003", "", 2, "Taken with food")).to.throw(
			"Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		);
		expect(newRegistry.getCat("CAT-003").getMedArray()).to.deep.equal([]);
	});

	test("Error outcome 2 - trying to add a medication with no instructions", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		expect(() => newRegistry.addMed("CAT-003", "Antibiotic", 2, "")).to.throw(
			"Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		);
		expect(newRegistry.getCat("CAT-003").getMedArray()).to.deep.equal([]);
	});

	test("Error outcome 3 - trying to add a medication for a cat which already has a medication with the same name added", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.addMed("CAT-003", "Antibiotic", 2, "Taken with food");

		expect(() => newRegistry.addMed("CAT-003", "Antibiotic", 3, "Taken before food")).to.throw(
			"This medication is already prescribed for this cat",
		);
		expect(newRegistry.getCat("CAT-003").getMedArray()).to.deep.equal([new Med("Antibiotic", 2, "Taken with food")]);
	});

	test("Success outcome 1 - changing health status from healthy to monitor", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		newRegistry.changeStatus("CAT-003", "monitor");

		expect(newRegistry.getCat("CAT-003").getHealthStatus()).to.equal("monitor");
	});

	test("Success outcome 2 - Adding a medication to a cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");

		const med: Med = newRegistry.getMed("CAT-001", "Antibiotic");

		expect(med.getName()).to.equal("Antibiotic");
		expect(med.getDosage()).to.equal(2);
		expect(med.getInstructions()).to.equal("Give with food");
	});

	test("Success outcome 3 - Adding two medications to a cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");
		newRegistry.addMed("CAT-001", "Pain-killer", 1, "Give in the morning");

		const meds: Med[] = newRegistry.getMedArray("CAT-001");

		expect(meds.map((med: Med) => med.getName())).to.deep.equal(["Antibiotic", "Pain-killer"]);
	});

	test("Success outcome 4 - viewing which cats are taking Antibiotic", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");
		newRegistry.addMed("CAT-001", "Pain-killer", 1, "Give in the morning");
		newRegistry.addMed("CAT-003", "Antibiotic", 1, "Give in the evening");

		const cats: Cat[] = newRegistry.prescribedMed("Antibiotic");

		expect(cats.map((cat: Cat) => cat.getId())).to.deep.equal(["CAT-001", "CAT-003"]);
	});

	test("Success outcome 4 - no cats are taking Probiotic", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");
		newRegistry.addMed("CAT-001", "Pain-killer", 1, "Give in the morning");
		newRegistry.addMed("CAT-003", "Antibiotic", 1, "Give in the evening");

		expect(newRegistry.prescribedMed("Probiotic")).to.deep.equal([]);
	});

	test("Success outcome 5 - changing one cats health status doesnt affect other cats in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

		newRegistry.changeStatus("CAT-002", "monitor");

		expect(newRegistry.getCat("CAT-001").getHealthStatus()).to.equal("healthy");
		expect(newRegistry.getCat("CAT-002").getHealthStatus()).to.equal("monitor");
		expect(newRegistry.getCat("CAT-003").getHealthStatus()).to.equal("healthy");
	});
});

describe("Success and Error outcomes from user story 4", () => {
	test("Error outcome 1 - asking for cats needing attention using an empty location", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.changeStatus("CAT-001", "monitor");
		newRegistry.changeStatus("CAT-002", "needs-vet");

		expect(() => newRegistry.catsNeedingAttention("")).to.throw("Location cannot be empty");
	});

	test("Success outcome 1 - viewing only cats in a registry that need attention at a location", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
		newRegistry.changeStatus("CAT-001", "monitor");
		newRegistry.changeStatus("CAT-002", "needs-vet");

		const catsAttention: Cat[] = newRegistry.catsNeedingAttention("first-floor-carpark");

		expect(catsAttention.map((cat: Cat) => cat.getId())).to.deep.equal(["CAT-001", "CAT-002"]);
	});

	test("Success outcome 2 - all cats at a location are healthy", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");

		expect(newRegistry.catsNeedingAttention("first-floor-carpark")).to.deep.equal([]);
	});

	test("Success outcome 3 - all cats need attention at a location", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
		newRegistry.changeStatus("CAT-001", "monitor");
		newRegistry.changeStatus("CAT-002", "needs-vet");
		newRegistry.changeStatus("CAT-003", "needs-vet");

		const catsAttention: Cat[] = newRegistry.catsNeedingAttention("first-floor-carpark");

		expect(catsAttention.map((cat: Cat) => cat.getId())).to.deep.equal(["CAT-001", "CAT-002", "CAT-003"]);
	});

	test("Success outcome 4 - cats whose status changed from healthy is included", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
		newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
		newRegistry.changeStatus("CAT-001", "monitor");
		newRegistry.changeStatus("CAT-002", "needs-vet");

		expect(newRegistry.catsNeedingAttention("first-floor-carpark").map((cat: Cat) => cat.getId())).to.deep.equal([
			"CAT-001",
			"CAT-002",
		]);

		newRegistry.changeStatus("CAT-003", "needs-vet");

		expect(newRegistry.catsNeedingAttention("first-floor-carpark").map((cat: Cat) => cat.getId())).to.deep.equal([
			"CAT-001",
			"CAT-002",
			"CAT-003",
		]);
	});
});

describe("Testing removeMed", () => {
	test("Removing med when its not prescribed for a cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addMed("CAT-001", "Antibiotic", 2, "with food");
		newRegistry.addMed("CAT-001", "Painkiller", 2, "with food");

		expect(() => newRegistry.removeMed("CAT-001", "Probiotic")).to.throw(
			"No medication with this name is prescribed for this cat",
		);
	});

	test("Removing med when it is prescribed for a cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addMed("CAT-001", "Antibiotic", 2, "with food");
		newRegistry.addMed("CAT-001", "Painkiller", 2, "with food");

		newRegistry.removeMed("CAT-001", "Antibiotic");

		const meds: Med[] = newRegistry.getMedArray("CAT-001");

		expect(meds.map((med: Med) => med.getName())).to.deep.equal(["Painkiller"]);
	});

	test("Removing med for non-existent cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addMed("CAT-001", "Antibiotic", 2, "with food");
		newRegistry.addMed("CAT-001", "Painkiller", 2, "with food");

		expect(() => newRegistry.removeMed("CAT-099", "Antibiotic")).to.throw(
			"Cat with this id does not exist in the registry",
		);
	});
});

describe("Testing changeLocation", () => {
	test("Empty location gives an error", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");

		expect(() => newRegistry.changeLocation("CAT-001", "")).to.throw("Location cannot be empty");
	});

	test("Changing location for non existent cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");

		expect(() => newRegistry.changeLocation("CAT-099", "second-floor-carpark")).to.throw(
			"Cat with this id does not exist in the registry",
		);
	});

	test("Changing location for cat in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");

		newRegistry.changeLocation("CAT-001", "second-floor-carpark");

		expect(newRegistry.getCat("CAT-001").getLocation()).to.equal("second-floor-carpark");
	});
});

describe("Mutation related tests", () => {
	test("Mutating the array returned by getAllCats does not change the registry array", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");

		const allCats: Cat[] = newRegistry.getAllCats();
		allCats.pop();

		expect(newRegistry.getAllCats()).to.have.length(2);
	});

	test("Mutating the array returned by getMedArray does not change the medication array", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addMed("CAT-001", "Antibiotic", 2, "give with food");
		newRegistry.addMed("CAT-001", "Painkiller", 1, "give with food");

		const meds: Med[] = newRegistry.getMedArray("CAT-001");
		meds.pop();

		expect(newRegistry.getMedArray("CAT-001")).to.have.length(2);
	});

	test("Mutating the array returned by prescribedMed does not change the registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.addMed("CAT-001", "Antibiotic", 2, "give with food");
		newRegistry.addMed("CAT-002", "Antibiotic", 1, "give with food");

		const cats: Cat[] = newRegistry.prescribedMed("Antibiotic");
		cats.pop();

		expect(newRegistry.prescribedMed("Antibiotic")).to.have.length(2);
	});

	test("Mutating the array returned by catsNeedingAttention does not change the registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
		newRegistry.changeStatus("CAT-001", "monitor");
		newRegistry.changeStatus("CAT-002", "needs-vet");

		const catsAttention: Cat[] = newRegistry.catsNeedingAttention("first-floor-carpark");

		catsAttention.pop();

		expect(newRegistry.catsNeedingAttention("first-floor-carpark")).to.have.length(2);
	});
});

describe("Directly testing Cat and Med classes", () => {
	test("Testing Cat with empty id", () => {
		expect(() => new Cat("", "Ash", "first-floor-carpark")).to.throw("id, name, and location cannot be empty");
	});

	test("Testing Cat with empty name", () => {
		expect(() => new Cat("CAT-001", "", "first-floor-carpark")).to.throw("id, name, and location cannot be empty");
	});

	test("Testing Cat with empty location", () => {
		expect(() => new Cat("CAT-001", "Ash", "")).to.throw("id, name, and location cannot be empty");
	});

	test("Testing Med with empty name", () => {
		expect(() => new Med("", 2, "with food")).to.throw(
			"Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		);
	});

	test("Testing Med with 0 dosage", () => {
		expect(() => new Med("Antibiotic", 0, "with food")).to.throw(
			"Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		);
	});

	test("Testing Med with empty instructions", () => {
		expect(() => new Med("Antibiotic", 2, "")).to.throw(
			"Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		);
	});
});


describe("Success and Error outcomes from User Story 7", () => {
    test("Success outcome 1 - adding a general visit note to an existing cat", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        newRegistry.addGenNote("CAT-001", "Fed the cat");

        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal(["1. Fed the cat"]);
    });

    test("Success outcome 1 - adding a medical visit note to an existing cat", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        newRegistry.addMedNote("CAT-001", "Applied wound dressing");

        expect(newRegistry.showMedNotes("CAT-001")).to.deep.equal(["1. Applied wound dressing"]);
    });

    test("Success outcome 2 - adding another note does not overwrite previous notes", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        newRegistry.addGenNote("CAT-001", "Fed the cat");
        newRegistry.addGenNote("CAT-001", "Refilled water");

        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal([
            "2. Refilled water",
            "1. Fed the cat",
        ]);
    });

    test("Success outcome 3 - viewing visit notes in reverse chronological order", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        newRegistry.addGenNote("CAT-001", "Fed the cat");
        newRegistry.addGenNote("CAT-001", "Refilled water");
        newRegistry.addGenNote("CAT-001", "Checked appetite");

        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal([
            "3. Checked appetite",
            "2. Refilled water",
            "1. Fed the cat",
        ]);
    });

    test("Success outcome 4 - deleting a specific general note without affecting other notes", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        newRegistry.addGenNote("CAT-001", "Fed the cat");
        newRegistry.addGenNote("CAT-001", "Refilled water");
        newRegistry.addGenNote("CAT-001", "Checked appetite");

        newRegistry.removeGenNote("CAT-001", 2);

        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal([
            "2. Checked appetite",
            "1. Fed the cat",
        ]);
    });

    test("Success outcome 4 - deleting a medical note does not affect general notes", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        newRegistry.addGenNote("CAT-001", "Fed the cat");
        newRegistry.addMedNote("CAT-001", "Gave medication");
        newRegistry.addMedNote("CAT-001", "Checked wound");

        newRegistry.removeMedNote("CAT-001", 1);

        expect(newRegistry.showMedNotes("CAT-001")).to.deep.equal([
            "1. Checked wound",
        ]);
        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal([
            "1. Fed the cat",
        ]);
    });

    test("Error outcome 1 - adding a general note for a cat that does not exist", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        expect(() => newRegistry.addGenNote("CAT-099", "Fed the cat")).to.throw(
            "Cat with this id does not exist in the registry"
        );

        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal([]);
    });

    test("Error outcome 1 - adding a medical note for a cat that does not exist", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        expect(() => newRegistry.addMedNote("CAT-099", "Gave medication")).to.throw(
            "Cat with this id does not exist in the registry"
        );

        expect(newRegistry.showMedNotes("CAT-001")).to.deep.equal([]);
    });

    test("Error outcome 2 - deleting a general note that does not exist", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.addGenNote("CAT-001", "Fed the cat");
        newRegistry.addGenNote("CAT-001", "Refilled water");

        expect(() => newRegistry.removeGenNote("CAT-001", 3)).to.throw(
            "Note does not exist"
        );

        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal([
            "2. Refilled water",
            "1. Fed the cat",
        ]);
    });

    test("Error outcome 2 - deleting a medical note that does not exist", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.addMedNote("CAT-001", "Gave medication");

        expect(() => newRegistry.removeMedNote("CAT-001", 2)).to.throw(
            "Note does not exist"
        );

        expect(newRegistry.showMedNotes("CAT-001")).to.deep.equal([
            "1. Gave medication",
        ]);
    });

    test("Success outcome 5 - notes added to one cat do not affect another cat", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

        newRegistry.addGenNote("CAT-001", "Fed the cat");
        newRegistry.addMedNote("CAT-002", "Checked wound");

        expect(newRegistry.showGenNotes("CAT-001")).to.deep.equal(["1. Fed the cat"]);
        expect(newRegistry.showMedNotes("CAT-001")).to.deep.equal([]);
        expect(newRegistry.showGenNotes("CAT-002")).to.deep.equal([]);
        expect(newRegistry.showMedNotes("CAT-002")).to.deep.equal(["1. Checked wound"]);
    });
});


describe("Success and Error outcomes from User Story 8", () => {
    test("Success outcome 1 - archiving an existing cat", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        const archivedId = newRegistry.archiveCat("CAT-001", "Adopted");

        expect(archivedId).to.equal("CAT-001");
        expect(newRegistry.getArchivedCats()).to.deep.equal([
            { cat: new Cat("CAT-001", "Ash", "first-floor-carpark"), reason: "Adopted" },
        ]);
    });

    test("Success outcome 2 - archived cat is removed from active registry", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

        newRegistry.archiveCat("CAT-001", "Adopted");

        expect(newRegistry.getAllCats()).to.deep.equal([
            new Cat("CAT-002", "Oyen", "second-floor-carpark"),
        ]);
        expect(() => newRegistry.getCat("CAT-001")).to.throw(
            "Cat with this id does not exist in the registry"
        );
    });

    test("Success outcome 3 - archiving one cat does not affect other cats", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
        newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");

        newRegistry.archiveCat("CAT-002", "Relocated");

        expect(newRegistry.getAllCats()).to.deep.equal([
            new Cat("CAT-001", "Ash", "first-floor-carpark"),
            new Cat("CAT-003", "Mimi", "first-floor-carpark"),
        ]);
        expect(newRegistry.getArchivedCats()).to.have.length(1);
    });

    test("Success outcome 4 - archiving multiple cats preserves their reasons", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

        newRegistry.archiveCat("CAT-001", "Adopted");
        newRegistry.archiveCat("CAT-002", "Relocated");

        expect(newRegistry.getArchivedCats()).to.deep.equal([
            { cat: new Cat("CAT-001", "Ash", "first-floor-carpark"), reason: "Adopted" },
            { cat: new Cat("CAT-002", "Oyen", "second-floor-carpark"), reason: "Relocated" },
        ]);
        expect(newRegistry.getAllCats()).to.deep.equal([]);
    });

    test("Success outcome 5 - archived cat retains its health status and medications", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.changeStatus("CAT-001", "monitor");
        newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");

        newRegistry.archiveCat("CAT-001", "Transferred to shelter");

        const archivedCat = newRegistry.getArchivedCats()[0].cat;

        expect(archivedCat.getHealthStatus()).to.equal("monitor");
        expect(archivedCat.getMedArray()).to.deep.equal([
            new Med("Antibiotic", 2, "Give with food"),
        ]);
    });

    test("Success outcome 6 - archived cat retains its general and medical notes", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.addGenNote("CAT-001", "Fed the cat");
        newRegistry.addMedNote("CAT-001", "Checked wound");

        newRegistry.archiveCat("CAT-001", "Adopted");

        const archivedCat = newRegistry.getArchivedCats()[0].cat;

        expect(archivedCat.getGenNotes()).to.deep.equal(["1. Fed the cat"]);
        expect(archivedCat.getMedNotes()).to.deep.equal(["1. Checked wound"]);
    });

    test("Error outcome 1 - archiving a cat that does not exist", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        expect(() => newRegistry.archiveCat("CAT-099", "Adopted")).to.throw(
            "Cat does not exist in the registry"
        );

        expect(newRegistry.getArchivedCats()).to.deep.equal([]);
        expect(newRegistry.getAllCats()).to.deep.equal([
            new Cat("CAT-001", "Ash", "first-floor-carpark"),
        ]);
    });

    test("Error outcome 2 - archiving a cat with an empty reason", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        expect(() => newRegistry.archiveCat("CAT-001", "")).to.throw(
            "Reason for archiving cannot be empty"
        );

        expect(newRegistry.getArchivedCats()).to.deep.equal([]);
        expect(newRegistry.getAllCats()).to.have.length(1);
    });

    test("Error outcome 2 - archiving a cat with whitespace-only reason", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");

        expect(() => newRegistry.archiveCat("CAT-001", "   ")).to.throw(
            "Reason for archiving cannot be empty"
        );

        expect(newRegistry.getArchivedCats()).to.deep.equal([]);
        expect(newRegistry.getAllCats()).to.have.length(1);
    });

    test("Error outcome 3 - attempting to archive an already archived cat", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.archiveCat("CAT-001", "Adopted");

        expect(() => newRegistry.archiveCat("CAT-001", "Relocated")).to.throw(
            "Cat does not exist in the registry"
        );

        expect(newRegistry.getArchivedCats()).to.have.length(1);
        expect(newRegistry.getArchivedCats()[0].reason).to.equal("Adopted");
    });

    test("Success outcome 7 - modifying returned archived array does not affect registry", () => {
        const newRegistry: Registry = new Registry();
        newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
        newRegistry.archiveCat("CAT-001", "Adopted");

        const archivedCats = newRegistry.getArchivedCats();
        archivedCats.pop();

        expect(newRegistry.getArchivedCats()).to.have.length(1);
    });
});

