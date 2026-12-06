# SetupActivityText

`core/site-setup/SetupActivityText.js`

The few words the island shows for what the model is doing in the tab right
now, from the tool call it just started: "Opening app.clickup.com", "Clicking",
"Reading the page".

## Methods

- `SetupActivityText.forCall(toolName, params, offerTools = [])`:
  - one of the offer's own tools (`[{ name, activity? }]`): the `activity` it
    declares, else `WORKING` ("Working");
  - `navigate`: "Opening <host of params.url>", or "Opening a page" when the
    address does not parse;
  - a page tool in `FIXED` (`click`, `click_at`, `type`, `fill_form`,
    `press_key`, `select_option`, `set_date`, `set_slider`, `scroll`,
    `wait_for`, and the reading tools, which all say `READING`, "Reading the
    page");
  - anything else: `WORKING`.
