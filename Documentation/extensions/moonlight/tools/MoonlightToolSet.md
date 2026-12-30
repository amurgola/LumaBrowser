# MoonlightToolSet

`extensions/moonlight/tools/MoonlightToolSet.js`

Data only: the nine `moonlight_*` tools as chat and MCP clients see them.

## Contents

- `TOOLS`: `moonlight_list_hosts`, `moonlight_open`, `moonlight_screenshot`, `moonlight_click`, `moonlight_type`, `moonlight_press_key`, `moonlight_scroll`, `moonlight_close`, `moonlight_wake`.
- `host` may be left out while exactly one host is open; for `moonlight_open`, while exactly one is paired. `moonlight_wake` always needs it.
- Coordinates are pixels of the picture `moonlight_screenshot` returns.
- All but `moonlight_list_hosts` and `moonlight_screenshot` are `mutating`, so a chat asks first.
