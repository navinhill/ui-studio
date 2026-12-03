---
"@navin_hill/ui-studio": patch
"@navin_hill/ui-studio-shell": patch
---

fix(shell): stop the placeholder sidebar user pointing at `/avatar.png`

The default `ShellUser` shipped with an avatar path that no consuming app has on
disk, so every consumer requested a missing asset and logged a 404 until it
injected a real user. The placeholder now has an empty avatar and renders the
initials fallback instead.
