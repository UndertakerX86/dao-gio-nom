# Nom Breeze Island

Vietnamese remains the default. The title and Settings switches save first, guard ongoing activities and store the choice separately in `daoGioNom.lang`. English loads on demand. The 1,921 entries cover dialogue, data tables, UI, accessibility text and photos. Version 41 and the save format are unchanged.

## Self-check

- Read the dictionary against the game rules. Fixed a stray “Hi, con!”, plurals, item names, tutorial hints and missing letter dates. Restored a hair model ID and adjusted small-screen menus, camera controls, speech bubbles and notifications.
- `node --check` passed for 19 scripts and both inline scripts. `node test.mjs` passed the Vietnamese tests and the checks for missing or unused keys, placeholders and Vietnamese letters.
- Scanned English in Chrome at 667×375, 874×402 and 1180×820. Used `__t` to advance the tutorial and reach all panels and tabs, shops, house, museum, villagers, visitors, festivals, mail and forms. No remaining flags in the screens scanned. Also checked portrait, a failed load and a blocked mid-contest switch.
- A populated save matched exactly after three switches via the title and Settings, including names, mail, furniture and inventory.

## Limits and wording to review

- Only 127.0.0.1 was allowed. No live cloud sync or peer visits (`js/cloud.js:12`, `js/net.js:14`). Tested caching with a mock worker (`sw.js:6`), not a device install (`js/main.js:936`). Random dialogue branches were sampled in Chrome.
- “Stag beetle” follows the tree habitat and size (`js/data.js:80`, `js/en.js:74`). The English shop upgrade names Granny, who runs the shop. The Vietnamese line names Waffles (`js/main.js:690`, `js/en.js:1566`). Fictional painting credits use English nicknames or unaccented spellings (`js/en.js:522`).
