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

The Community Cat Registry follows a layered design, separating the domain model, REST API, and frontend interface.

**Domain Model:** `Registry` manages the collection of cats, including registration, retrieval, updates, filtering, and archiving. Each `Cat` stores its ID, name, location, health status, medications, and general and medical notes. The `Med` and notes classes manage their respective data and validation rules. `Registry` depends on these model classes to perform operations on cats.

**REST API:** The server exposes HTTP endpoints for interacting with the registry. Route handlers depend on the domain model to retrieve and modify data, while the frontend communicates with the server through HTTP requests.

**Frontend API (`client/api.ts`):** Functions such as `getCats()`, `getACat()`, `addACat()`, `changeLoc()`, and `archiveCatById()` handle HTTP requests and validate responses. These functions depend on the injected `FetchLike` function rather than directly accessing the domain model.

**Frontend Components:** `Dashboard` coordinates the user interface through `start()` and `showCat()`. It creates and communicates with six specialized components:

- `NewCatPanel` — registers cats through `addCat()`.
- `MedicationPanel` — adds and displays medications through `start()` and `display()`.
- `GeneralNotesPanel` and `MedicalNotesPanel` — manage their respective notes through `start()` and `display()`.
- `ArchiveCatPanel` — archives cats and refreshes the active and archived lists.
- `FilterPanel` — filters cats by location or prescribed medication.

These panels depend on functions from `client/api.ts`. They communicate with `Dashboard` through callbacks rather than directly manipulating its private fields. For example, `NewCatPanel` invokes callbacks to refresh the cat dropdown and display the newly registered cat.

### 2. Design Strengths

**Strength 1: Separation of responsibilities**

Decomposing `Dashboard` into specialized panels makes individual features easier to modify. For example, changing how medications are entered or displayed would primarily involve `MedicationPanel`, without modifying the general and medical notes panels. Similarly, adding another filtering criterion would mainly involve `FilterPanel` and the relevant API function.

This reduces the likelihood that changes to one feature will unintentionally affect unrelated features.

**Strength 2: Reduced coupling through callbacks and API abstraction**

Components such as `NewCatPanel` and `ArchiveCatPanel` receive callbacks for refreshing the interface instead of directly accessing `Dashboard`'s private elements. Consequently, the internal implementation of `Dashboard.showCat()` or the dropdown can change without requiring the panels to know those details.

Furthermore, frontend components communicate through `client/api.ts` rather than constructing HTTP requests themselves. Since API functions accept `FetchLike`, network requests can be replaced with mock implementations during testing without changing the frontend components.

### 3. Design Weaknesses and Improvements

**Weakness 1: Duplication between the notes panels**

`GeneralNotesPanel` and `MedicalNotesPanel` contain very similar logic for displaying notes, adding notes, deleting notes, validating note numbers, and handling forms.

If a future requirement introduced another notes category, such as feeding notes, a third panel with substantially duplicated functionality might be needed. Similarly, changing how note deletion works would require changes in both existing panels, increasing the risk of inconsistent behaviour.

**Improvement:** Introduce a configurable `NotesPanel` that accepts the relevant HTML selectors and API functions as constructor parameters. The same class could then manage different note categories without duplicating their event-handling logic.

**Weakness 2: Dashboard still has multiple responsibilities and depends on concrete panels**

Although `Dashboard` has been decomposed, it still handles location and health-status updates, displays basic cat information, initializes every concrete panel, and coordinates their callbacks.

For example, adding a new editable cat attribute, such as an estimated age, would require changes to the domain model, REST API, frontend API, and `Dashboard`'s fields, event listeners, and display logic. As more attributes are introduced, `Dashboard` could become large again.

**Improvement:** Extract the basic cat information and update functionality into a separate `CatDetailsPanel`. `Dashboard` would then focus primarily on coordinating components and responding to cat selection. This would localize future changes to editable cat attributes and reduce the number of responsibilities handled by `Dashboard`.






















