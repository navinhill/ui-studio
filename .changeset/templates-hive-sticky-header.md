---
"@navin_hill/ui-studio-templates": patch
---

Hive template: the nav header is now sticky and in flow instead of `position: fixed`, so it stays inside host scroll containers (including the Studio showcase) and never covers host chrome; initial render no longer scrolls the host page, and hosts that supply `onNavigate` own scroll restoration.
