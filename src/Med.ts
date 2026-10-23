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

    public constructor(name: string, dosage: number, instructions: string) {
        if (name === "" || instructions === "" || dosage <= 0) {
            throw new Error("Medication dosage must be > 0 times per day, and name/instructions cannot be empty");
        }
        this.name = name;
        this.dosage = dosage;
        this.instructions = instructions;
    }
    
    public getName(): string {
        return this.name;
    }

    public getDosage(): number {
        return this.dosage;
    }

    public getInstructions(): string {
        return this.instructions;
    }
}