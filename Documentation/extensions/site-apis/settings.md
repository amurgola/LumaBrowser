# settings.html

`extensions/site-apis/settings.html`

The Settings > Site APIs page (manifest `settings.placement: 'tab'`), mounted by the shell's slot manager before the
renderer activates. The markup carries ResonantJs bindings; [SettingsPage](ui/SettingsPage.md) mounts one view over it.

## Elements

- `#ext-sapi-newBtn` (`res.newSite`): New site API; `#ext-sapi-summary` (`summaryText`): the "2 sites, 5 endpoints,
  3 validated." line; `#ext-sapi-picker` (`res-display="pickerOpen"`): the persisted-tab picker card with its intro
  (`pickerIntro`), the tab buttons (`pickerTabs` through `sapiPickerTab`, drawn inside `.sapi-picker-tabs` with
  `res-container`) and Cancel (`res.closePicker`).
- `#ext-sapi-sites`: the `sites` list through `sapiSite` ([SiteCard](ui/SiteCard.md)), with `sapiNoSites` as its
  empty state, drawn inside the element (`res-container`).
- A closing "Chat tools" field describing the `siteapi_*` and `site_apis_*` tools.

## Decisions

The page's own `.sapi-*` rules live in a `<style>` block at the top of the file (the shared ui-kit classes
`luma-card`, `luma-badge`, `luma-btn`, `luma-field`, `luma-code`, `luma-error`, `luma-empty` and `ext-divider`
carry the rest), so the extension ships no CSS file and `extensions/extension-styles.css` stays untouched.
`.sapi-endpoint-list` and `.sapi-picker-tabs` are `display: contents`: they are the wrappers of nested lists, so
the rows inside keep the card's and the picker's flex gaps.
