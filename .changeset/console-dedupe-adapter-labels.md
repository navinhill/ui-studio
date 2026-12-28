---
"@navin_hill/cli": patch
---

Stop repeating adapter names in the project console when the staged fallback is the same adapter.

Capabilities tiles and the drawer show `Adapter → Fallback` only when the fallback differs (so a console-mailer mock no longer reads "Console mailer → Console mailer"), and Mission Control folds the Serving column into Adapter, showing `→ serving` only when it differs.
