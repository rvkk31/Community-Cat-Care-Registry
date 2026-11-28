# Community Cat Care Registry

This application is a Community Cat Care Registry designed to help people keep track of the community or stray cat colonies they regularly care for. Users can add cats to the registry, view the cats currently in their care, update information such as a cat’s health status, and identify cats that may need extra attention. The application is mainly intended for community cat caregivers who may be looking after several cats at the same time. 

It can be difficult to remember the condition and status of every cat, especially when some need to be monitored more closely than others. This application keeps that information organized in one place and makes it easier for caregivers to notice which cats may need further care or a visit to the vet. 

## User Interview

I interviewed a community cat caregiver in Singapore who looks after a colony of 23 cats in an industrial estate. The caregiver regularly feeds the cats, checks on their general condition, and keeps a closer eye on cats that appear sick, injured, or behave differently from usual.

From the interview, I learned that one of the main challenges in caring for a large group of cats is keeping track of each cat’s condition over time. Some cats may need to be monitored for several days, while others may require medication or veterinary attention. Another challenge is that the usual caregiver may sometimes be unavailable because of work, travel, or other commitments, meaning that another caregiver may need to temporarily take over. In that situation, having one registry containing important information about each cat would make it much easier for another caregiver to understand which cats are being cared for, where they are usually found, and what medications are prescribed for each of them.

Based on this, I decided that the application should store each cat’s name, usual location, health status, and any medications the cat is currently taking. Each medication will include its name, the number of times it should be given per day, and instructions for giving it. This would be especially useful when care is handed over to another person, since they would be able to see how a medication should be administered rather than relying on verbal instructions.

Each cat will also have a unique registry ID so that its record can be clearly distinguished from other cats. This ID could be printed on a label attached to the cat’s collar, making it easier for caregivers to match a physical cat to its record in the registry. I also added a feature that allows caregivers to view only cats that currently need additional attention.


## User Stories

### Story 1: Register a community cat 

#### Statement

As a community cat caregiver, I want to compile information about the cats I take care of, so that I have an easy to access record of the cats being cared for.

#### Success Criteria

* Given an empty registry, when I want to add a cat with a unique registry ID, name, and usual location, then the cat is added to the registry with all of its information recorded.

* Given a registry that already contains several cats, when I want to add another cat with a new registry ID, then the new cat is added without changing the existing cats' information.

#### Error Criteria

* Given a registry that already contains a cat with the ID "CAT-001", when I try to add another cat with the ID "CAT-001", then the operation reports an error and the second cat is not added.

* Given a cat with an empty id, name, or location, when I try to add the cat to the registry, then the operation reports an error and the registry remains unchanged.


### Story 2: View registered cats

#### Statement

As a new community cat caregiver who just took over responsibility for a colony of cats, I want to view the cats in the registry and their recorded information, so that I can understand which cats are currently being cared for.

#### Success Criteria

* Given a registry containing three cats, when I ask to view information about all cats currently being cared for, then I get information about all the three cats.

* Given a registry containing a cat with the ID "CAT-002", when I look up "CAT-002", then I receive the information belonging to that cat.

* When I create a new registry and ask to view the cats in the registry, I receive an empty collection.

#### Error Criteria

* Given a registry that does not contain a cat with the ID "CAT-999", when I try to look up "CAT-999", then the operation reports an error rather than returning a different cat.


### Story 3: Update a cat's care information

#### Statement

* As a community cat caregiver, I want to be able to update a cat's health status and medication information, so that the registry reflects the cat's current care needs.

#### Success Criteria

* Given a cat whose health status is "healthy", when I ask to change its status to "monitor", then its recorded health status becomes "monitor".

* Given a cat with no medications recorded, when I ask to add a medication with the name "Antibiotic", a dosage frequency of two times per day, and instructions "Give with food", then that medication name with its dosage and instructions is recorded for the cat.

* Given a cat that already has one medication recorded, when I ask to add a different medication, then both medications are recorded for that cat.

* Given a medication "Antibiotic", when I ask which cats are taking 'Antibiotic', then I get information of only the cats in the registry which are prescribed 'Antibiotic'.

* Given several cats in the registry, when I update the health status or medication information of one cat, then the information belonging to the other cats remains unchanged.

* Given several cats in the registry, when I want to view the medication information of one cat, then I receive the information pertaining to that cat.

#### Error Criteria

* Given a registry that does not contain a cat with the ID "CAT-999", when I try to update its health status or add a medication to it, then the operation reports an error and no cat in the registry is changed.

* Given a medication with a dosage frequency of zero or fewer times per day, or the medication's name or instructions are absent, when I try to add the medication to a cat, then the operation reports an error and the medication is not added.

* Given a cat that already has a medication named "Antibiotic" recorded, when I try to add another medication named "Antibiotic" to the same cat, then the operation reports an error and the duplicate medication is not added.


### Story 4: Find cats needing attention

#### Statement

As a community cat caregiver, I want to aware of which cats in each of the locations need additional attention, so that I can quickly identify cats that should be monitored more closely or taken to a vet.

#### Success Criteria

* Given a location containing one "healthy" cat, one "monitor" cat, and one "needs-vet" cat, when I ask for the cats at that location needing attention, then I receive exactly the "monitor" cat and the "needs-vet" cat.

* Given a location where every cat has a health status of "healthy", when I ask for the cats needing attention, then I receive an empty collection.

* Given a location where every cat has a health status of either "monitor" or "needs-vet", when I ask for the cats needing attention, then I receive all of the cats at that location.

* Given a cat whose status is changed from "healthy" to "monitor", when I ask again for cats needing attention at that cat's location, then that cat is included in the result.

#### Error Criteria

* Given a registry of cats, when I ask for cats needing attention using an empty location, then the operation reports an error rather than searching with an invalid location.

### Story 5: Save Cat Registry

#### Statement

As a community cat caregiver, I want changes I make to the cat registry to be saved so that I do not lose updated information when the application is restarted.

#### Success Criteria

* Given that the cat registry is running, when I successfully add a cat, change a cat's health status or location, or add or remove a medication, then the updated registry is saved so that the changes can be restored the next time the application starts.

#### Error Criteria

* Given that I make a valid change to the registry, when the application is unable to save the updated registry, then the save operation reports an error rather than silently treating the data as successfully saved.

### Story 6: Restore Saved Cat Registry

#### Statement

As a community cat caregiver, I want previously saved cat information to be restored when the application starts so that I can continue working with the registry from where I left off.

#### Success Criteria

* Given that a valid saved cat registry exists, when the application starts, then the saved cats, their locations, health statuses, and medications are restored. 

* Given that no saved registry exists, when the application starts for the first time, then it starts with an empty registry.

#### Error Criteria

* Given that a saved registry file exists, when the file cannot be read, contains invalid data, or contains data that would violate the registry invariants, then the application reports an error instead of loading the invalid registry.

### Story 7: Record Caregiver Visit Notes

#### Statement

As a community cat caregiver, I want to record observations and actions taken during visits to individual cats so that other caregivers can review previous visits and provide consistent care.

#### Success Criteria

* Given that a cat exists in the registry, when a caregiver records a visit note containing the observations, and care provided, then the note is added to that cat's visit history.

* Given that a cat already has visit notes, when a caregiver adds another note, then the new note is saved without overwriting previous notes.

* Given that a cat has recorded visit notes, when a caregiver views its visit history, then all notes are displayed in reverse chronological order, with the most recent first.

* Given that a caretaker wants to delete a note, then that specific note is deleted without affecting other notes

#### Error Criteria

* Given that a cat does not exist in the registry, when a caregiver attempts to add a visit note using that cat's ID, then the application reports an error and does not save the note.

* Given that a caregiver attempts to delete a note that does not exist, then the application reports and error and
does not delete any note

### Story 8: Archive a Cat's Record

#### Statement

As a community cat caregiver, I want to archive the record of a cat that has permanently left the colony so that the active registry remains up to date while preserving the cat's historical information.

#### Success Criteria

* Given that a cat exists in the registry, when a caregiver archives its record and provides a reason, then the cat is marked as archived and removed from the active registry.

* Given that a cat has been archived, when a caregiver views the active registry or searches for cats needing attention, then the archived cat is excluded from the results.

* Given that a cat has been archived, when a caregiver accesses its archived record, then the cat's previous health status, medications, and care history remain available for review.

#### Error Criteria

* Given that a cat does not exist in the registry, when a caregiver attempts to archive its record, then the application reports an error and leaves the registry unchanged.

* Given that a cat has already been archived, when a caregiver attempts to archive the same cat again, then the application reports an error and does not create a duplicate archived record.


## Final Design

### 1. Main Classes and Dependencies

The Community Cat Registry is divided into three main parts: the domain model, the REST API, and the frontend.

**Domain Model:** The `Registry` class manages the collection of cats, including registration, retrieval, filtering, updates, and archiving. Each `Cat` stores its ID, name, location, health status, medications, and notes. The `Med` and `Notes` classes manage their respective information and validation rules. `Registry` depends on these classes to perform operations on cats.

**REST API:** The server exposes HTTP endpoints that allow the frontend to retrieve and modify registry information. The route handlers interact with the domain model to perform the requested operations.

**Frontend API:** The `CatApi` interface defines the operations available to the frontend, including `getCats()`, `getACat()`, `addACat()`, `changeSts()`, and `archiveCatById()`. The `HttpsApi` class implements this interface, using a `FetchLike` function to send HTTP requests. It also checks response data and returns `Result` objects to indicate success or failure.

**Frontend Components:** The `Dashboard` class coordinates the interface through its `start()` and `showCat()` methods. It creates and manages six specialized components:

- `NewCatPanel` registers new cats through `addCat()`.
- `MedicationPanel` manages adding, deleting, and displaying medications.
- `GeneralNotesPanel` manages general notes.
- `MedicalNotesPanel` manages medical notes.
- `ArchiveCatPanel` archives cats and updates the active and archived lists.
- `FilterPanel` filters cats by location or prescribed medication.

`Dashboard` and its panels depend on the `CatApi` interface rather than directly on `HttpsApi` or `FetchLike`. The panels also receive callbacks from `Dashboard` to retrieve the selected cat's ID and refresh the interface after successful operations.

### 2. Design Strengths

**Strength 1: Reduced coupling through the CatApi interface**

Previously, `Dashboard` and its panels depended directly on `FetchLike` and called HTTP-related functions. The introduction of `CatApi` separates the frontend interface from the implementation of HTTP requests.

For example, `MedicationPanel` calls `this.catApi.addNewMed()` without knowing how the HTTP request is constructed. If the application later used a different method of accessing registry data, a new implementation of `CatApi` could be introduced without changing the panels.

This also makes testing easier. A `FakeCatApi` could implement the same interface and return predefined results without requiring a running server.

**Strength 2: Better cohesion through decomposition**

The original `Dashboard` handled registration, medications, notes, filtering, archiving, and displaying cat information. These responsibilities have now been separated into six specialized panels, each focusing on a particular feature.

For example, changing how medications are displayed would primarily require modifying `MedicationPanel`, while changes to filtering would primarily affect `FilterPanel`. This reduces the risk of unintentionally affecting unrelated functionality.

Furthermore, panels communicate with `Dashboard` through callbacks rather than directly accessing its private fields. For example, `NewCatPanel` requests a dropdown refresh through a callback instead of directly manipulating `Dashboard`'s cat picker. This preserves encapsulation and reduces coupling between components.

### 3. Design Weaknesses and Improvements

**Weakness 1: Dashboard still has multiple responsibilities**

Although much of the original `Dashboard` has been decomposed, it still manages the cat dropdown, displays cat information, handles location and health-status updates, and coordinates all six panels.

For example, if the registry introduced additional editable attributes such as a cat's estimated age or vaccination status, `Dashboard` would need more HTML fields, event listeners, and update logic. As additional features are introduced, the class could become large again, making future changes harder to manage.

**Improvement:** Extract the display and editing of basic cat information into a separate `CatDetailsPanel`. This class would manage the cat's name, ID, location, health status, and any additional editable attributes. `Dashboard` would primarily coordinate the components and manage cat selection. This would improve cohesion by giving each class a more focused responsibility.

**Weakness 2: Refresh callbacks do not communicate failures**

Some panels depend on callbacks from `Dashboard` to refresh the interface after an operation. For example, `ArchiveCatPanel` invokes `refreshPicker()` and `refreshArchivePicker()` after successfully archiving a cat. However, these callbacks return `Promise<void>`.

If a subsequent request to retrieve the updated cats fails, the callback displays an error message but returns normally. `ArchiveCatPanel` cannot distinguish between a successful and failed refresh, so it may continue resetting the form and clearing the error message.

This makes it harder to extend the application with features such as retrying failed refreshes or informing users that an operation succeeded but the displayed information could not be updated.

**Improvement:** Change the refresh callbacks to return `Promise<Result<void, string>>` instead of `Promise<void>`. The panels could then explicitly check whether the refresh succeeded before resetting forms or clearing messages. This would make failures easier to handle consistently and preserve the distinction between a successful registry operation and a failed interface update.