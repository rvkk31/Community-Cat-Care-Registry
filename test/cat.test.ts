import { assert } from "node:console";
import { type Result } from "@ubccpsc/210-toolkit/core";
import { assertOk, checkError, checkExpect, describe, test } from "@ubccpsc/210-toolkit/testing";
import {
	type Cat,
	catsNeedingAttention,
	type Med,
	makeCat,
	makeMed,
	makeRegistry,
	prescribedMed,
	type Registry,
	type Status,
} from "../src/cat";

//Error outcomes from User story 1
describe("Success and Error outcomes from User Story 1", () => {
	test(
		"Testing the collection invariant - No duplicate cat-ids allowed in registry",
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
		"Testing the collection invariant - Registry unchanged after trying to add duplicate id cat",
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
		"Testing the collection invariant - duplicate cats names with unique ids allowed",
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
		"Adding 3 cats with valid id, name, location",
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
		"Registry will not accept cat with empty id - registry unchanged",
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
		"Registry will not accept cat with empty name",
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
		"Registry will not accept cat with empty location",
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
});

describe("Success and Error outcomes from user story 2", () => {
	test(
		"Trying to view a cat that does not exist in registry",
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
		"Viewing all cats in registry",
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
		"Trying to view CAT-002, that exists in registry",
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
		"Trying to view cats in a new registry gets back an empty array",
		checkExpect(() => {
			const newRegistry: Registry = makeRegistry();
			return newRegistry.getAllCats();
		}, []),
	);
});

describe("Success and Error outcomes from user story 3", () => {
    test("Error outcome 1 - trying to update healthStatus of cat which does not exist in registry",
        checkExpect(() => {
            const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
                return newRegistry.changeStatus("CAT-099", "monitor");
        }, { ok: false, error: "Cat with this id does not exist in the registry" }),    
    );

    test("Error outcome 1 - trying to update medications of cat which does not exist in registry",
        checkExpect(() => {
            const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
                return newRegistry.addMed("CAT-099", "Antibiotic", 2, "Taken with food")
        }, { ok: false, error: "Cat with this id does not exist in the registry" }),    
    );

    test("Error outcome 2 - trying to add a medication with dosage = 0",
        checkExpect(() => {
            const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
                return newRegistry.addMed("CAT-003", "Antibiotic", 0, "Taken with food");
        }, { ok: false, error: "Medication dosage must be > 0 times per day, and name/instructions cannot be empty" },),
    );

    
});
