
import { describe, expect, test } from "vitest";
import { Cat, Med, Registry, type Status } from "../src/cat";


describe("Success and Error outcomes from User Story 1", () => {
	test("Error outcome 1 - Testing the collection invariant - No duplicate cat-ids allowed in registry", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark"); 

		expect(() => newRegistry.addCat("CAT-002", "Mimi", "first-floor-carpark")).to.throw("Cat with this id already exists in registry");
	});

	test("Error outcome 1 - Testing the collection invariant - Registry unchanged after trying to add duplicate id cat", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => 
			newRegistry.addCat("CAT-002", "Mimi", "first-floor-carpark")).to.throw("Cat with this id already exists in registry");

		expect(newRegistry.getAllCats()).to.deep.equal([
			new Cat("CAT-001", "Ash", "first-floor-carpark"),
			new Cat("CAT-002", "Oyen", "second-floor-carpark"),
		]);
	});

	test("Error outcome 2 - Registry will not accept cat with empty id", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => 
			newRegistry.addCat("", "Mimi", "first-floor-carpark")).to.throw("id, name, and location cannot be empty");
	});

	test("Error outcome 2 - Registry unchanged after trying to add cat with empty id", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() =>
			newRegistry.addCat("", "Mimi", "first-floor-carpark")).to.throw("id, name, and location cannot be empty");

		expect(newRegistry.getAllCats()).to.deep.equal([
			new Cat("CAT-001", "Ash", "first-floor-carpark"),
			new Cat("CAT-002", "Oyen", "second-floor-carpark"),
		]);
	});

	test("Error outcome 2 - Registry will not accept cat with empty name", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => 
			newRegistry.addCat("CAT-003", "", "first-floor-carpark")).to.throw("id, name, and location cannot be empty");
	});

	test("Error outcome 2 - Registry will not accept cat with empty location", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() => 
			newRegistry.addCat("CAT-003", "Mimi", "")).to.throw("id, name, and location cannot be empty");
	});

	test("Success outcome 1 - Testing the collection invariant - duplicate cats names with unique ids allowed", () => {
		const newRegistry: Registry = new Registry();
		newRegistry.addCat("CAT-001", "Ash", "first-floor-carpark");
		newRegistry.addCat("CAT-002", "Oyen", "second-floor-carpark");

		expect(() =>
			newRegistry.addCat("CAT-003", "Ash", "first-floor-carpark")).not.to.throw();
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
			new Cat("CAT-003", "Mimi", "first-floor-carpark")
		])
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
})

