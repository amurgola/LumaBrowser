# SiteSetupSurface

`core/shell/extensions/SiteSetupSurface.js`

`context.siteSetup`: lets an add-on offer a setup for the sites it can connect
("Enable sync to Hub" on a ClickUp tab). The offer shows on the island over a
matching tab ([SiteSetupIsland](../../../ui/shell/site-setup/SiteSetupIsland.md))
and is removed with the add-on
([ExtensionTeardown](ExtensionTeardown.md)).

## Methods

- `new SiteSetupSurface({ registry = SiteSetupRegistry.shared, getService = () => null })`;
  `key` is `siteSetup`. `getService()` answers the
  [SiteSetupService](../../site-setup/SiteSetupService.md), or `null` before
  the window's services exist.
- `forExtension(extensionId, manifest)` ->
  `{ register(offer), unregister(offerId), refresh() }`:
  - `register(offer)`: registers the offer in
    [SiteSetupRegistry](../../site-setup/SiteSetupRegistry.md) under the
    add-on, with `source` defaulting to the manifest's `name` (else the
    extension id). Returns the listed form
    `{ id, label, source, hosts, needsModel }`. Throws on an invalid offer.
  - `unregister(offerId)`: removes one offer; true when it existed.
  - `refresh()`: what is connected changed (a source was added or removed), so
    every open tab is judged again. Does nothing before the service exists.

## For add-on authors

```js
context.siteSetup.register({
  id: 'my-addon.example',
  label: 'Enable sync to My Add-on',
  hosts: ['app.example.com'],              // each covers itself and its subdomains
  isBound(tab) { return false; },          // true when this tab is already connected (may be async)
  plan(tab) {                              // what the island shows before Start
    return { summary: 'What this does.', steps: ['First step.', 'Second step.'], warnings: [] };
  },
  // Exactly one of:
  async run(tab, { progress, signal }) {   // the add-on does the steps itself, no model; signal aborts on Stop
    return { message: 'Shown on the island when done.' };
  },
  async agent(tab) {                       // the user's default model does the steps in the tab
    return {
      instructions: 'Guidance for the model on this site.',
      tools: [{ name, description, inputSchema, handler, activity }],
      withhold: ['get_source', 'screenshot'],   // optional: page tools this setup's model does not get
      input: { label, placeholder, handler },   // optional: a text box on the island while the user is asked
    };
  },
});
```

- `tab`: `{ id, url, host, partition, persisted }`
  ([SiteSetupTab](../../site-setup/SiteSetupTab.md)).
- `plan`: `{ summary, steps, warnings }`, or a promise of it. With `agent`, the
  steps are also what the model is told to do, word for word. An optional
  `label` names the offer for this page ("Install Nova XL"). Answer nothing
  (`null`) for a page of the site that has nothing to set up.
- An `agent` tool is a chat mode tool: `handler(params, ctx)` runs in the main
  process and its reply goes to the model. `activity` is the line the island
  shows while the tool runs. Keep secrets inside the handler: read them there
  and return only a confirmation.
- `withhold` names page tools ([SiteSetupMode](../../site-setup/SiteSetupMode.md)`.PAGE_TOOLS`)
  to leave out of the turn. Use it when a step puts a secret on the page, so
  the model cannot read the page's text or picture.
- A model that is stuck, or that reaches a step only the user can do, asks
  them on the island ("Your turn": the question, "I'm there, continue" and
  Exit). With `input`, that card also has a text box: `handler(text, tab)` runs
  in the main process with what the user typed, which is never shown to the
  model. Resolve `{ success: true, message }` to finish the setup with that
  message, or `{ success: false, error }` to keep the question open with the
  reason above it. The finished setup must leave the tab bound, as after any
  run.
- An offer with `agent` shows only while the user has a default model; an offer
  with `run` shows without one.
- An `isBound` that throws counts as bound, so the island stays away.
- Call `context.siteSetup.refresh()` when what `isBound` answers may have
  changed.
- An older app has no `context.siteSetup`: check for it before registering.
