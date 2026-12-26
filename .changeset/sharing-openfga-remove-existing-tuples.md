---
"@navin_hill/sharing-openfga": patch
---

`remove()` now reads the subject/object tuples and deletes only the relations that actually exist, one request per relation, tolerating a tuple that disappears concurrently. OpenFGA rejects a Write that deletes a tuple which does not exist, so the previous "delete viewer, editor and admin in one request" approach failed against a real OpenFGA server (found by live verification against OpenFGA v1.23.1). The README documents the contract and unit tests cover pagination, no-op removal, concurrent-delete tolerance and error propagation.
