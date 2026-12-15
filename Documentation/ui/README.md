# UI: how it is built and changed

Start here before adding or changing anything a user sees. All UI in LumaBrowser is built one way: data in a
view, markup in ResonantJs templates, the look in shared `.luma-*` classes. These pages are that way written
down, so the next surface is built like the last one.

## The pages

| Page | Read it when |
|---|---|
| [Building UI](BuildingUi.md) | Always, first. The rule, a view from top to bottom, every binding, the review checklist. |
| [Design system](DesignSystem.md) | Deciding how something looks: color, type, spacing, what a notice or a badge may be. |
| [Template catalogue](TemplateCatalogue.md) | Before writing markup: the shared pieces and each feature's template class, by name. |
| [UI patterns](UiPatterns.md) | Building a list, a form, a menu, a nested view, drag and drop, progress: the one way each is done, with a file to copy from. |
| [UI traps](UiTraps.md) | Before a first view, and when a view misbehaves. |
| [Testing UI](UiTesting.md) | Writing the view's test and looking at the surface in an isolated instance. |
| [UI exceptions](UiExceptions.md) | Something seems not to fit Resonant. The short list of what stays outside it, and how an exception is added. |

Reference: [ResonantView](../core/llm-server/ui/js/resonant/ResonantView.md) (the view class),
[UiParts](../core/llm-server/ui/js/templates/UiParts.md) and
[UiTemplates](../core/llm-server/ui/js/templates/UiTemplates.md) (shared components),
[FieldForm](../core/llm-server/ui/js/forms/FieldForm.md) (typed forms),
[resonant.js](../core/llm-server/ui/resonant.md) (the vendored framework and what the app relies on).

## Changing UI, step by step

1. **Read** the view you are changing, its template class, its test and its doc. For a new surface read
   [Building UI](BuildingUi.md) and find the nearest existing surface in the
   [catalogue](TemplateCatalogue.md) to build it like.
2. **Look at it running** before you touch it, in an isolated instance, and keep the screenshots
   ([Testing UI](UiTesting.md)).
3. **Find the pieces.** A component comes from `UiParts`. A shape the feature already draws comes from its
   `<Feature>Templates` class. A typed control is a `FieldForm` field. Only what is left is new markup.
4. **Shape the data.** Decide the view's variables and what a row holds. Write or extend `_row(record)` so the
   row has a `key` and every property the template will read, already worded.
5. **Write the template** from the pieces, with bindings and no data in it. Write handlers that take the item.
6. **Put a shared shape where it belongs** (see below) the moment a second place needs it. Do not copy it.
7. **Test** the view in jsdom: states, handlers, a refresh that keeps rows, what the user types.
8. **Look at it running** again and compare with step 2.
9. **Update the docs**: the view's page, its template class's page, the
   [catalogue](TemplateCatalogue.md) when a shared or feature template was added or changed, and
   `Documentation/index.md` for new, moved and deleted files.
10. **Go down the [review checklist](BuildingUi.md#review-checklist).**

## Where a piece of markup lives

| It is | It lives in | Named |
|---|---|---|
| A `.luma-*` component (button, switch, badge, progress) | `UiParts`, as a function | `UiParts.<component>` |
| A small shape drawn from a list of entries on any surface (badge, action, menu item) | `UiTemplates`, registered on every view | a plain name: `badge`, `action` |
| A typed form control | `FieldTemplates` | `field:<type>` |
| A shape several views of one feature draw (a Settings record row, a runtime row) | that feature's `<Feature>Templates.js`, registered by each view that uses it | the feature's name first: `settingsRecord`, `runtimeRow` |
| A shape one view draws | a static string on that view's class | `MARKUP`, `ROW`, or the template's name in capitals |

A shape moves up this table when a second user appears: from a view to its feature's template class when
another view of the feature needs it, from a feature to `UiParts` / `UiTemplates` when another feature does.
It is moved, not copied; the first user is changed to read it from the new place in the same change.

## Names

- **A view class** is named for what it shows (`SharingTokensList`, `TabStripView`, `RuntimeRows`), one class
  per file, with the two-sentence purpose comment on top. It owns one `ResonantView` in `_view`.
- **A feature's template class** is `<Feature>Templates` with the templates as static strings and a static
  `TEMPLATES` map (`{ name: markup }`) that views spread into their own `templates`.
- **A template name** is camelCase; a kind variant is `name:kind` (`field:select`, `menuItem:sep`). The shared
  names (`badge`, `chip`, `action`, `menuItem`, `keyValue`, `stat`, the notice parts) are taken.
- **State**: lists are plural nouns (`rows`, `keys`, `tabs`), flags are adjectives (`busy`, `open`), words
  shown as they are end in `Text` (`createdText`).
- **Rows**: `key` first, then what the template reads. The function that builds one is `_row(record)`; for
  several kinds, `_<kind>Row(record)`.
- **Handlers** are verbs (`create`, `revoke`, `toggle`). `action` and `menu` are the handlers the shared
  `action` and `menuItem` templates call.
- **CSS classes do not change** because of how a view is built. A wrapper a list needs gets a class in the
  area's own stylesheet.

## Shared files

`UiParts.js`, `UiTemplates.js`, `FieldTemplates.js`, `FieldForm.js`, `ResonantView.js` and each
`<Feature>Templates.js` are read by many views.

- Add to them; do not change what an existing piece draws unless every user is meant to change, and then look
  at each user.
- A new piece comes with a test and a row in its doc table and in the [catalogue](TemplateCatalogue.md).
- A piece with an option nobody passes loses the option.

## Changing the framework

`core/llm-server/ui/resonant.js` is the owner's ResonantJs, vendored byte for byte and never edited here.

1. When a view cannot be expressed, first check [UI patterns](UiPatterns.md) and [UI traps](UiTraps.md): most
   "missing" things exist.
2. A real gap is fixed in the ResonantJs checkout (`~/WebstormProjects/ResonantJs`): the change in
   `resonant.js`, a test in `test/`, the README and `aiagent.md`, then `npm test` and `npm run build`.
4. Never work around a gap with hand-written DOM code in a view. A workaround that ships becomes the pattern
   the next view copies.

## New kinds of surface

- **A new page or window** loads `resonant.js` as a classic script before its module entry and imports the
  shared modules by the route its kind of page uses ([resonant.js](../core/llm-server/ui/resonant.md), "How
  modules use it"). It is checked under its real Content Security Policy.
- **An extension's UI** follows the same rule and imports the same shared modules. A distributable add-on
  lists each of its UI modules in its manifest's assets, and its version is raised when its files change.
- **A popup in another document** (the overlay) receives data and draws it with a view of its own.
