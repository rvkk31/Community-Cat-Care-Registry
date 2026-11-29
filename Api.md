### CAT REGISTRY API

Every response body is JSON. 
A cat object has the following shape:

```json
{
  "id": "CAT-001",
  "name": "Ash",
  "location": "Carpark",
  "healthstatus": "monitor",
  "medication": [
    {
      "name": "Antibiotic",
      "dosage": 2,
      "instructions": "with food"
    }
  ]
}
```

Every failure response has the body `{ "error": "<message>" }`, where the message says what was wrong. 

### GET /health

Checks that the backend is responding.

* Path Parameters: None.
* Success: 200 with { "ok": true }.
* Errors: None defined by this endpoint

### GET /cats

Returns all cats currently registered, in registry order.

* Path Parameters: None.
* Success: 200 with an array of cat objects in the JSON shape described above. Returns [] when the registry is empty.
* Errors: No application-specific error outcome.

### POST /cats

Registers a new cat.

* Path Parameters: None.
* Body: A JSON object containing three non-empty strings: { "id": "CAT-001", "name": "Ash", "location": "Carpark" }
* Success: 201 with the submitted { "id": string, "name": string, "location": string } object. The new cat starts as "healthy" with no medications.
* Errors:
     * 400 with { "error": string } if the body is not an object or one of id, name, or location is missing, not a string, or empty.
     * 409 with { "error": string } if a cat with the same ID already exists.
     * 500 with { "error": string } if the updated registry cannot be saved to disk (or another unexpected server error occurs).

### GET /cats/:id

Returns one cat by ID.

* Path Parameters: id, the ID of the cat to retrieve.
* Success: 200 with the cat object, including id, name, location, healthstatus, and medication.
* Errors:
    * 404 with { "error": string } if no cat with that ID exists.
    * 500 with { "error": string } for an unexpected server error.

### PUT /cats/:id/status

Changes an existing cat's health status.

* Path Parameters: id, the ID of the cat to update.
* Body: A JSON string that is "healthy", "monitor", or "needs-vet", for example:
"monitor"
* Success: 200 with the new status string, such as "monitor".
* Errors:
    * 400 with { "error": string } if the body is not one of the three permitted status strings.
    * 404 with { "error": string } if the cat does not exist.
    * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### PUT /cats/:id/location

Changes an existing cat's recorded location.

* Path Parameters: id, the ID of the cat to update.
* Body: A non-empty JSON string, for example: "carpark"
* Success: 200 with the new location string.
* Errors:
    * 400 with { "error": string } if the body is not a non-empty string.
    * 404 with { "error": string } if the cat does not exist.
    * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### GET /cats/:id/meds

Returns the medications prescribed to a particular cat.

* Parameters: id (path), the cat's ID.
* Success: 200 with an array of medication objects, each shaped as { "name": string, "dosage": number, "instructions": string }. Returns [] if the cat has no medications.
* Errors:
    * 404 with { "error": string } if the cat does not exist.
    * 500 with { "error": string } for an unexpected server error.

### POST /cats/:id/med

Prescribes a new medication to an existing cat.

* Path Parameters: id, the cat's ID.
* Body: A JSON medication object:
{ "name": "Antibiotic", "dosage": 2, "instructions": "with food" }
name and instructions must be non-empty strings; dosage must be a positive whole number.
* Success: 201 with the submitted medication object.
* Errors:
    * 400 with { "error": string } if the body is malformed, a string field is missing/empty, or dosage is not a positive whole number.
    * 404 with { "error": string } if the cat does not exist.
    * 409 with { "error": string } if that medication name is already prescribed to the cat.
    * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### GET /cats/:id/meds/:med

Returns a named medication for a particular cat.

* Path Parameters: id, the cat's ID; med, the medication name.
* Success: 200 with the medication object { "name": string, "dosage": number, "instructions": string }.
* Errors:
    * 404 with { "error": string } if either the cat or the named medication is not found.
    * 500 with { "error": string } for an unexpected server error.

### DELETE /cats/:id/meds/:med

Removes the named medication from an existing cat.

* Path Parameters: id, the cat's ID; med, the medication name to remove.
* Success: 200 with the removed medication's name as a JSON string, for example "Antibiotic".
* Errors:
    * 404 with { "error": string } if the cat or the named medication does not exist.
    * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### GET /cats/search/attention

Returns cats at a specified location whose health status is "monitor" or "needs-vet".

* Query Parameters: location (required query), a non-empty string. Example: GET /cats/search/attention?location=carpark.
* Success: 200 with an array of cat objects matching both the location and health-status conditions. Returns [] when no cats match.
* Errors:
    * 400 with { "error": "location cannot be empty" } when location is missing or empty, e.g. GET /cats/search/attention?location=.

### GET /meds/:med/cats

Returns all cats prescribed a medication with the specified name.

* Path Parameters: med, the medication name to search for.
* Success: 200 with an array of matching cat objects. Returns [] when no cats are prescribed that medication.
* Errors: No defined error outcome.

//User story 7 -------------------------------------------------------------------------------------------
### POST /cats/:id/general-notes

Adds a general visit note to an existing cat.

* Path Parameters: id, the ID of the cat.
* Body: A non-empty JSON string containing the caregiver's observations or care provided, for example: "Fed the cat and refilled water".
* Success: 201 with the submitted note as a JSON string. The note is numbered and added to the beginning of the cat's general notes without overwriting previous notes.
* Errors:
  * 400 with { "error": string } if the body is not a non-empty string.
  * 404 with { "error": string } if the cat does not exist.
  * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### POST /cats/:id/medical-notes

Adds a medical visit note to an existing cat.

* Path Parameters: id, the ID of the cat.
* Body: A non-empty JSON string describing the medical observations or care provided, for example: "Applied wound dressing".
* Success: 201 with the submitted note as a JSON string. The note is numbered and added to the beginning of the cat's medical notes without overwriting previous notes.
* Errors:
  * 400 with { "error": string } if the body is not a non-empty string.
  * 404 with { "error": string } if the cat does not exist.
  * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### GET /cats/:id/general-notes

Returns all general visit notes for a particular cat.

* Path Parameters: id, the cat's ID.
* Success: 200 with an array of numbered note strings in reverse chronological order, with the newest note first. For example: ["2. Refilled water", "1. Fed the cat"]. Returns [] if no general notes exist.
* Errors:
  * 404 with { "error": string } if the cat does not exist.
  * 500 with { "error": string } for an unexpected server error.

### GET /cats/:id/medical-notes

Returns all medical visit notes for a particular cat.

* Path Parameters: id, the cat's ID.
* Success: 200 with an array of numbered medical note strings in reverse chronological order, with the newest note first. Returns [] if no medical notes exist.
* Errors:
  * 404 with { "error": string } if the cat does not exist.
  * 500 with { "error": string } for an unexpected server error.

### DELETE /cats/:id/general-notes/:num

Removes a specific general visit note from an existing cat.

* Path Parameters: id, the cat's ID; num, the positive whole-number identifier of the note to remove.
* Success: 200 with the removed note as a JSON string. Remaining notes are preserved and renumbered sequentially.
* Errors:
  * 400 with { "error": string } if the note number is not a positive whole number.
  * 404 with { "error": string } if the cat or specified note does not exist.
  * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### DELETE /cats/:id/medical-notes/:num

Removes a specific medical visit note from an existing cat.

* Path Parameters: id, the cat's ID; num, the positive whole-number identifier of the note to remove.
* Success: 200 with the removed note as a JSON string. Remaining medical notes are preserved and renumbered sequentially.
* Errors:
  * 400 with { "error": string } if the note number is not a positive whole number.
  * 404 with { "error": string } if the cat or specified note does not exist.
  * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

//User story 8 -----------------------------------------------------------------------------------------
### POST /cats/:id/archive

Archives an existing cat and records the reason for archiving.

* Path Parameters: id, the ID of the cat to archive.
* Body: A non-empty JSON string specifying the reason for archiving, for example: "Adopted". Whitespace-only reasons are not accepted.
* Success: 200 with the archived cat's ID as a JSON string, for example "CAT-001". The cat is removed from the active registry and added to the archived collection along with its reason. Its health status, medications, and visit notes are preserved.
* Errors:
  * 400 with { "error": string } if the reason is missing, not a string, empty, or contains only whitespace.
  * 404 with { "error": string } if the cat does not exist in the active registry or has already been archived.
  * 500 with { "error": string } if saving the updated registry fails (or another unexpected server error occurs).

### GET /cats/archive/list

Returns all archived cats along with their reasons for archiving.

* Path Parameters: None.
* Success: 200 with an array of archived cat records, each containing { "cat": Cat, "reason": string }. The cat property contains the archived cat's information, while reason contains the reason for archiving. Returns [] when no cats have been archived.
* Errors: No application-specific error outcome.









