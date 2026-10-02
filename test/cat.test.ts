import { assert } from "node:console";
import { type Result } from "@ubccpsc/210-toolkit/core";
import { assertOk, checkError, checkExpect, describe, test } from "@ubccpsc/210-toolkit/testing";
import { type Cat, type Med, makeCat, makeMed, makeRegistry, type Registry, type Status } from "../src/cat";

describe("Success and Error outcomes from User Story 1", () => {
	test(
		"Error outcome 1 - Testing the collection invariant - No duplicate cat-ids allowed in registry",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				return newRegistry.addCat("CAT-002", "Mimi", "first-floor-carpark");
			},
			{ ok: false, error: "Cat with this id already exists in registry" },
		),
	);

	test(
		"Error outcome 1 - Testing the collection invariant - Registry unchanged after trying to add duplicate id cat",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
			newRegistry.addCat("CAT-002", "Mimi", "first-floor-carpark");
			return newRegistry.getAllCats();
		}, [
			assertOk(makeCat("CAT-001", "Ash", "first-floor-carpark")),
			assertOk(makeCat("CAT-002", "Oyen", "second-floor-carpark")),
		]),
	);

	test(
		"Error outcome 2 - Registry will not accept cat with empty id",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				return newRegistry.addCat("", "Mimi", "first-floor-carpark");
			},
			{ ok: false, error: "id, name, and location cannot be empty" },
		),
	);

	test(
		"Error outcome 2 - Registry unchanged after trying to add cat with empty id",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
			newRegistry.addCat("", "Mimi", "first-floor-carpark");
			return newRegistry.getAllCats();
		}, [
			assertOk(makeCat("CAT-001", "Ash", "first-floor-carpark")),
			assertOk(makeCat("CAT-002", "Oyen", "second-floor-carpark")),
		]),
	);

	test(
		"Error outcome 2 - Registry will not accept cat with empty name",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				return newRegistry.addCat("CAT-003", "", "first-floor-carpark");
			},
			{ ok: false, error: "id, name, and location cannot be empty" },
		),
	);

	test(
		"Error outcome 2 - Registry will not accept cat with empty location",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				return newRegistry.addCat("CAT-003", "Mimi", "");
			},
			{ ok: false, error: "id, name, and location cannot be empty" },
		),
	);

	test(
		"Success outcome 1 - Testing the collection invariant - duplicate cats names with unique ids allowed",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				return newRegistry.addCat("CAT-003", "Ash", "first-floor-carpark");
			},
			{ ok: true, value: undefined },
		),
	);

	test(
		"Success outcome 2 - Adding 3 cats with valid id, name, location",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			return newRegistry.getAllCats();
		}, [
			assertOk(makeCat("CAT-001", "Ash", "first-floor-carpark")),
			assertOk(makeCat("CAT-002", "Oyen", "second-floor-carpark")),
			assertOk(makeCat("CAT-003", "Mimi", "first-floor-carpark")),
		]),
	);
});

describe("Success and Error outcomes from user story 2", () => {
	test(
		"Error outcome 1 - Trying to view a cat that does not exist in registry",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.getCat("CAT-099");
			},
			{ ok: false, error: "Cat with this id does not exist in the registry" },
		),
	);

	test(
		"Success outcome 1 - Viewing all cats in registry",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			return newRegistry.getAllCats();
		}, [
			assertOk(makeCat("CAT-001", "Ash", "first-floor-carpark")),
			assertOk(makeCat("CAT-002", "Oyen", "second-floor-carpark")),
			assertOk(makeCat("CAT-003", "Mimi", "first-floor-carpark")),
		]),
	);

	test(
		"Success outcome 2 - Trying to view CAT-002, that exists in registry",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.getCat("CAT-002");
			},
			{ ok: true, value: assertOk(makeCat("CAT-002", "Oyen", "second-floor-carpark")) },
		),
	);

	test(
		"Success outcome 3 - Trying to view cats in a new registry gets back an empty array",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			return newRegistry.getAllCats();
		}, []),
	);
});

describe("Success and Error outcomes from user story 3", () => {
	test(
		"Error outcome 1 - trying to update healthStatus of cat which does not exist in registry",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.changeStatus("CAT-099", "monitor");
			},
			{ ok: false, error: "Cat with this id does not exist in the registry" },
		),
	);

	test(
		"Error outcome 1 - trying to update medications of cat which does not exist in registry",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.addMed("CAT-099", "Antibiotic", 2, "Taken with food");
			},
			{ ok: false, error: "Cat with this id does not exist in the registry" },
		),
	);

	test(
		"Error outcome 2 - trying to add a medication with dosage = 0",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.addMed("CAT-003", "Antibiotic", 0, "Taken with food");
			},
			{ ok: false, error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty" },
		),
	);

	test(
		"Error outcome 2 - trying to add a medication with dosage < 0",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.addMed("CAT-003", "Antibiotic", -1, "Taken with food");
			},
			{ ok: false, error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty" },
		),
	);

	test(
		"Error outcome 2 - trying to add a medication with no name",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.addMed("CAT-003", "", 2, "Taken with food");
			},
			{ ok: false, error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty" },
		),
	);

	test(
		"Error outcome 2 - trying to add a medication with no instructions",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				return newRegistry.addMed("CAT-003", "Antibiotic", 2, "");
			},
			{ ok: false, error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty" },
		),
	);

	test(
		"Error outcome 3 - trying to add a medication for a cat which already has a medication with the same name added",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				newRegistry.addMed("CAT-003", "Antibiotic", 2, "Taken with food");
				return newRegistry.addMed("CAT-003", "Antibiotic", 3, "Taken before food");
			},
			{ ok: false, error: "This medication is already prescribed for this cat" },
		),
	);

	test(
		"Success outcome 1 - changing health status from healthy to monitor",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				newRegistry.changeStatus("CAT-003", "monitor");
				return newRegistry.getCat("CAT-003");
			},
			{
				ok: true,
				value: {
					id: "CAT-003",
					name: "Mimi",
					location: "first-floor-carpark",
					healthstatus: "monitor",
					medication: [],
				},
			},
		),
	);

	test(
		"Success outcome 2 - Adding a medication to a cat",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");
				return newRegistry.getCat("CAT-001");
			},
			{
				ok: true,
				value: {
					id: "CAT-001",
					name: "Ash",
					location: "first-floor-carpark",
					healthstatus: "healthy",
					medication: [assertOk(makeMed("Antibiotic", 2, "Give with food"))],
				},
			},
		),
	);

	test(
		"Success outcome 3 - Adding two medications to a cat",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");
				newRegistry.addMed("CAT-001", "Pain-killer", 1, "Give in the morning");
				return newRegistry.getCat("CAT-001");
			},
			{
				ok: true,
				value: {
					id: "CAT-001",
					name: "Ash",
					location: "first-floor-carpark",
					healthstatus: "healthy",
					medication: [
						assertOk(makeMed("Antibiotic", 2, "Give with food")),
						assertOk(makeMed("Pain-killer", 1, "Give in the morning")),
					],
				},
			},
		),
	);

	test(
		"Success outcome 4 - viewing which cats are taking Antibiotic",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");
			newRegistry.addMed("CAT-001", "Pain-killer", 1, "Give in the morning");
			newRegistry.addMed("CAT-003", "Antibiotic", 1, "Give in the evening");
			return newRegistry.prescribedMed("Antibiotic");
		}, [
			{
				id: "CAT-001",
				name: "Ash",
				location: "first-floor-carpark",
				healthstatus: "healthy",
				medication: [
					assertOk(makeMed("Antibiotic", 2, "Give with food")),
					assertOk(makeMed("Pain-killer", 1, "Give in the morning")),
				],
			},
			{
				id: "CAT-003",
				name: "Mimi",
				location: "first-floor-carpark",
				healthstatus: "healthy",
				medication: [assertOk(makeMed("Antibiotic", 1, "Give in the evening"))],
			},
		]),
	);

	test(
		"Success outcome 4 - no cats are taking Probiotic",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.addMed("CAT-001", "Antibiotic", 2, "Give with food");
			newRegistry.addMed("CAT-001", "Pain-killer", 1, "Give in the morning");
			newRegistry.addMed("CAT-003", "Antibiotic", 1, "Give in the evening");
			return newRegistry.prescribedMed("Probiotic");
		}, []),
	);

	test(
		"Success outcome 5 - changing one cats health status doesnt affect other cats in registry,",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.changeStatus("CAT-002", "monitor");
			return newRegistry.getAllCats();
		}, [
			assertOk(makeCat("CAT-001", "Ash", "first-floor-carpark")),
			{ id: "CAT-002", name: "Oyen", location: "second-floor-carpark", healthstatus: "monitor", medication: [] },
			assertOk(makeCat("CAT-003", "Mimi", "first-floor-carpark")),
		]),
	);
});

describe("Success and Error outcomes from user story 4", () => {
	test(
		"Error outcome 1 - asking for cats needing attention using an empty location",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
				newRegistry.changeStatus("CAT-001", "monitor");
				newRegistry.changeStatus("CAT-002", "needs-vet");
				return newRegistry.catsNeedingAttention("");
			},
			{ ok: false, error: "Location cannot be empty" },
		),
	);

	test(
		"Success outcome 1 - viewing only cats in a registry that need attention at a location",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
			newRegistry.changeStatus("CAT-001", "monitor");
			newRegistry.changeStatus("CAT-002", "needs-vet");
			const catsAttention: Result<Cat[], string> = newRegistry.catsNeedingAttention("first-floor-carpark");
			if (catsAttention.ok === true) {
				return catsAttention.value;
			}
		}, [
			{ id: "CAT-001", name: "Ash", location: "first-floor-carpark", healthstatus: "monitor", medication: [] },
			{ id: "CAT-002", name: "Oyen", location: "first-floor-carpark", healthstatus: "needs-vet", medication: [] },
		]),
	);

	test(
		"Success outcome 2 - all cats at a location are healthy",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
			const catsAttention: Result<Cat[], string> = newRegistry.catsNeedingAttention("first-floor-carpark");
			if (catsAttention.ok === true) {
				return catsAttention.value;
			}
		}, []),
	);

	test(
		"Success outcome 3 - all cats need attention at a location",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
			newRegistry.changeStatus("CAT-001", "monitor");
			newRegistry.changeStatus("CAT-002", "needs-vet");
			newRegistry.changeStatus("CAT-003", "needs-vet");
			const catsAttention: Result<Cat[], string> = newRegistry.catsNeedingAttention("first-floor-carpark");
			if (catsAttention.ok === true) {
				return catsAttention.value;
			}
		}, [
			{ id: "CAT-001", name: "Ash", location: "first-floor-carpark", healthstatus: "monitor", medication: [] },
			{ id: "CAT-002", name: "Oyen", location: "first-floor-carpark", healthstatus: "needs-vet", medication: [] },
			{ id: "CAT-003", name: "Mimi", location: "first-floor-carpark", healthstatus: "needs-vet", medication: [] },
		]),
	);

	test(
		"Success outcome 4 - cats whose status changed from healthy is included",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
			newRegistry.changeStatus("CAT-001", "monitor");
			newRegistry.changeStatus("CAT-002", "needs-vet");
			newRegistry.catsNeedingAttention("first-floor-carpark");
			newRegistry.changeStatus("CAT-003", "needs-vet");
			const catsAttention: Result<Cat[], string> = newRegistry.catsNeedingAttention("first-floor-carpark");
			if (catsAttention.ok === true) {
				return catsAttention.value;
			}
		}, [
			{ id: "CAT-001", name: "Ash", location: "first-floor-carpark", healthstatus: "monitor", medication: [] },
			{ id: "CAT-002", name: "Oyen", location: "first-floor-carpark", healthstatus: "needs-vet", medication: [] },
			{ id: "CAT-003", name: "Mimi", location: "first-floor-carpark", healthstatus: "needs-vet", medication: [] },
		]),
	);
});

describe("Testing removeMed", () => {
	test(
		"Removing med when its not prescribed for a cat,",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
				newRegistry.addMed("CAT-001", "Antibiotic", 2, "with food");
				newRegistry.addMed("CAT-001", "Painkiller", 2, "with food");
				return newRegistry.removeMed("CAT-001", "Probiotic");
			},
			{ ok: false, error: "There is no medication with this name prescribed for this cat" },
		),
	);

	test(
		"Removing med when it is prescribed for a cat,",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
				newRegistry.addMed("CAT-001", "Antibiotic", 2, "with food");
				newRegistry.addMed("CAT-001", "Painkiller", 2, "with food");
				newRegistry.removeMed("CAT-001", "Antibiotic");
				const getAsh: Result<Cat, string> = newRegistry.getCat("CAT-001");
				if (getAsh.ok === true) {
					return getAsh.value;
				}
			},
			{
				id: "CAT-001",
				name: "Ash",
				location: "first-floor-carpark",
				healthstatus: "healthy",
				medication: [assertOk(makeMed("Painkiller", 2, "with food"))],
			},
		),
	);

	test(
		"Removing med for non-existent cat,",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
				newRegistry.addMed("CAT-001", "Antibiotic", 2, "with food");
				newRegistry.addMed("CAT-001", "Painkiller", 2, "with food");
				return newRegistry.removeMed("CAT-099", "Antibiotic");
			},
			{ ok: false, error: "Cat with this id does not exist in the registry" },
		),
	);
});

describe("Testing changeLocation", () => {
	test(
		"Empty location gives an error",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
				return newRegistry.changeLocation("CAT-001", "");
			},
			{ ok: false, error: "Location cannot be empty" },
		),
	);

	test(
		"Changing location for non existent cat",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
				return newRegistry.changeLocation("CAT-099", "second-floor-carpark");
			},
			{ ok: false, error: "Cat with this id does not exist in the registry" },
		),
	);

	test(
		"Changing location for cat in registry",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.changeLocation("CAT-001", "second-floor-carpark");
			return assertOk(newRegistry.getCat("CAT-001")).location;
		}, "second-floor-carpark"),
	);

	test(
		"Changing location for cat in registry - changing medication info does not affect cat in registry",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.changeLocation("CAT-001", "second-floor-carpark");
			newRegistry.addMed("CAT-001", "Antibiotic", 2, "with food");
			assertOk(newRegistry.getCat("CAT-001")).medication[0].dosage = 3;
			return assertOk(newRegistry.getCat("CAT-001")).medication[0].dosage;
		}, 2),
	);
});

describe("Mutation related test", () => {
	test(
		"Mutating information of a cat from getallcats function does not change the information of the cat in registry",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			const allCats: Cat[] = newRegistry.getAllCats();
			allCats[0].name = "Cooper";
			return assertOk(newRegistry.getCat("CAT-001")).name;
		}, "Ash"),
	);

	test(
		"Mutating information of a cat from getcat function does not change the information of the cat in registry",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			const allCats: Cat[] = newRegistry.getAllCats();
			allCats[0].id = "CAT-099";
			return assertOk(newRegistry.getCat("CAT-001")).id;
		}, "CAT-001"),
	);

	test(
		"Mutating medication information of a cat from prescribed med function does not change the medication information of the cat in registry",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.addMed("CAT-001", "Antibiotic", 2, "give with food");
			newRegistry.addMed("CAT-001", "Painkiller", 1, "give with food");
			newRegistry.addMed("CAT-002", "Antibiotic", 1, "give with food");

			const allCatsAntibiotic: Cat[] = newRegistry.prescribedMed("Antibiotic");
			allCatsAntibiotic[0].medication[0].dosage = 3;
			return assertOk(newRegistry.getCat("CAT-001")).medication[0].dosage;
		}, 2),
	);

	test(
		"Mutating information of a cat from catsNeedingAttention function does not change the information of the cat in registry",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
			newRegistry.addCat("CAT-002", "Oyen", "first-floor-carpark");
			newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
			newRegistry.addCat("CAT-004", "Ralph", "second-floor-carpark");
			newRegistry.changeStatus("CAT-001", "monitor");
			newRegistry.changeStatus("CAT-002", "needs-vet");
			const catsAttention: Cat[] = assertOk(newRegistry.catsNeedingAttention("first-floor-carpark"));
			catsAttention[0].name = "Cooper";
			return assertOk(newRegistry.getCat("CAT-001")).name;
		}, "Ash"),
	);
});

describe("Directly testing makeCat and makeMed", () => {
	test(
		"Testing makeCat with empty id",
		checkExpect(() => makeCat("", "Ash", "first-floor-carpark"), {
			ok: false,
			error: "id, name, and location cannot be empty",
		}),
	);

	test(
		"Testing makeCat with empty name",
		checkExpect(() => makeCat("CAT-001", "", "first-floor-carpark"), {
			ok: false,
			error: "id, name, and location cannot be empty",
		}),
	);

	test(
		"Testing makeCat with empty instructions",
		checkExpect(() => makeCat("CAT-001", "Ash", ""), { ok: false, error: "id, name, and location cannot be empty" }),
	);

	test(
		"Testing makeMed with empty name",
		checkExpect(() => makeMed("", 2, "with food"), {
			ok: false,
			error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		}),
	);

	test(
		"Testing makeMed with 0 dosage",
		checkExpect(() => makeMed("Antibiotic", 0, "with food"), {
			ok: false,
			error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		}),
	);

	test(
		"Testing makeMed with empty instructions",
		checkExpect(() => makeMed("Antibiotic", 2, ""), {
			ok: false,
			error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty",
		}),
	);
}); 