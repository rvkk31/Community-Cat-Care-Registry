
type ParsedCat = {
    id: string;
    name: string;
    location: string;
}

/**
 * Checks if given value is a string that is not empty
 * 
 * @param {unknown} value one field of the entered info
 * @param {string} name the name of the value
 * @returns {string} the value if it is a non empty string or an error otherwise
*/
function isNotEmptyString(value: unknown, name: string): string {
    if (typeof value !== "string" || value === "") {
        throw new Error(name + " must be a non empty string");
    }
    return value;
} 

/**
 * Checks if the entered cat info is valid
 * @param body the entered info
 * @returns an object containing the id, name, and location of the cat or error if enterted info is invalid
 */
export function parseCat(body: unknown): ParsedCat {
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        throw new Error("body must be a JSON object with id, name, and location");
	}
    
    const fields: Record<string, unknown> = { ...body };
    const strId = isNotEmptyString(fields.id, "Id");
    const strName = isNotEmptyString(fields.name, "Name");
    const strLocation = isNotEmptyString(fields.location, "Location");

    return { id: strId, name: strName, location: strLocation };  
}