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

### GET /cats/attention

Returns cats at a specified location whose health status is "monitor" or "needs-vet".

* Query Parameters: location (required query), a non-empty string. Example: GET /cats/attention?location=carpark.
* Success: 200 with an array of cat objects matching both the location and health-status conditions. Returns [] when no cats match.
* Errors:
    * 400 with { "error": "location cannot be empty" } when location is missing or empty, e.g. GET /cats/attention?location=.

### GET /meds/:med/cats

Returns all cats prescribed a medication with the specified name.

* Path Parameters: med, the medication name to search for.
* Success: 200 with an array of matching cat objects. Returns [] when no cats are prescribed that medication.
* Errors: No defined error outcome.










