/**
 * The Med class. A specific medication given to a cat in the registry.
 *
 * INVARIANTS:
 * - name cannot be empty
 * - dosage > 0
 * - instructions cannot be empty
 */
export class Med {
	private name: string;
	private dosage: number;
	private instructions: string;

	/**
	 * Creates a medication with the given name, dosage, and instructions.
	 *
	 * @param {string} name the name of the medication
	 * @param {number} dosage the number of times per day to give the medication
	 * @param {string} instructions instructions for administering the medication
	 * @throws {Error} if name or instructions is empty, or dosage is <= 0
	 */
	public constructor(name: string, dosage: number, instructions: string) {
		if (
			name.trim() === "" ||
			instructions.trim() === "" ||
			typeof dosage !== "number" ||
			!Number.isFinite(dosage) ||
			dosage <= 0 ||
			!Number.isInteger(dosage)
		) {
			throw new Error("Medication dosage must be > 0 times per day, and name/instructions cannot be empty");
		}
		this.name = name;
		this.dosage = dosage;
		this.instructions = instructions;
	}
	/**
	 * Gets the name of the medication.
	 *
	 * @returns {string} the medication's name
	 */
	public getName(): string {
		return this.name;
	}
	/**
	 * Gets the dosage frequency of the medication.
	 *
	 * @returns {number} the number of times per day to give the medication
	 */
	public getDosage(): number {
		return this.dosage;
	}
	/**
	 * Gets the instructions for administering the medication.
	 *
	 * @returns {string} the medication's instructions
	 */
	public getInstructions(): string {
		return this.instructions;
	}
}
