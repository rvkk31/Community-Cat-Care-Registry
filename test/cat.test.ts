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
describe("Error outcomes from User Story 1", () => {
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
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("CAT-003", "Mimi", "first-floor-carpark");
                return newRegistry.getAllCats();
			},
            [assertOk(makeCat("CAT-001", "Ash", "first-floor-carpark")),
             assertOk(makeCat("CAT-002", "Oyen", "second-floor-carpark")),
             assertOk(makeCat("CAT-003", "Mimi", "first-floor-carpark"))
            ],
		),
	);

    test(
		"Registry will not accept cat with empty id",
		checkExpect(
			() => {
				const newRegistry: Registry = makeRegistry();
				newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
				newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");
				newRegistry.addCat("", "Mimi", "first-floor-carpark");
                return newRegistry.getAllCats();
			},
            [assertOk(makeCat("CAT-001", "Ash", "first-floor-carpark")),
             assertOk(makeCat("CAT-002", "Oyen", "second-floor-carpark")),
            ],
		),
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









});
