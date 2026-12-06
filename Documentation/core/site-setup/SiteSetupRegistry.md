# SiteSetupRegistry

`core/site-setup/SiteSetupRegistry.js`

The registry of site-setup offers. An add-on contributes an offer ("Enable sync
to Hub") for the sites it can connect, through `context.siteSetup`
([SiteSetupSurface](../shell/extensions/SiteSetupSurface.md)). An offer names
its hosts, says whether a tab is already connected, describes its steps, and
carries them out either itself (`run`) or through the user's default model
driving the tab (`agent`). Extends
[ContributionRegistry](../shared/registry/ContributionRegistry.md).

## Methods

- `SiteSetupRegistry.shared`: the one instance core and the extension shell
  both reach.
- `register(offer, extensionId?)` (inherited): validates and stores the offer.
  Required: `id`, `label`, a non-empty `hosts` array, `isBound(tab)`,
  `plan(tab)`, and exactly one of `run(tab)` or `agent(tab)`. `source` is
  optional. Errors are prefixed `registerSiteSetup:`.
- `matching(host)`: the stored offers whose hosts cover `host`, in
  registration order (`[]` for an empty host).
- `hostMatches(host, pattern)` (static): `host` equals `pattern` or ends with
  `.pattern`, so `app.clickup.com` covers its subdomains and never a host that
  only ends with the same letters.
- `onChange(listener)`: `listener()` runs after every register or unregister;
  returns the unsubscribe function. A throwing listener is ignored.
- `get(id)` (inherited): the stored offer
  `{ id, label, source, hosts, isBound, plan, run | null, agent | null }`,
  hosts lowercased and trimmed.
- `list()`, `getById(id)` (inherited): the IPC-safe form
  `{ id, label, source, hosts, needsModel }`; the functions never leave the
  main process. `needsModel` is true for an offer with `agent`.

## Offer shape

```js
{
  id: 'personal-hub.clickup',
  label: 'Enable sync to Hub',
  source: 'Hub',                    // who offers it; the surface fills in the add-on's name
  hosts: ['app.clickup.com'],
  isBound(tab) {},                  // true (or a promise of true) when the tab is already connected
  plan(tab) {},                     // { summary, steps: [text], warnings: [text] }
  run(tab, { progress, signal }) {}, // OR
  agent(tab) {},                    // { instructions, tools: [{ name, description, inputSchema, handler, activity? }] }
}
```

`tab` is a [SiteSetupTab](SiteSetupTab.md):
`{ id, url, host, partition, persisted }`.

## Why

- Exactly one of `run` and `agent`: an offer is either a few steps the add-on
  can do by itself, or steps on the site that need a model to find its way
  through the pages. The service chooses the run class from which one is there.
- The listing drops the functions so the chrome can be told what is on offer
  without anything callable crossing IPC.
