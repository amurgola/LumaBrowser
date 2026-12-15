# WizardFinisher

`core/shell/ui/wizard/WizardFinisher.js` (ES module)

Applies the choices on Finish or Skip setup and closes the wizard.

## Methods

- `new WizardFinisher(wizard)`, `finish()`: locks the footer through
  `frame.setFooter({ locked: true, nextLabel: 'Applying…' })`,
  then in order: first run (`electronAPI.getSetupComplete()` falsy) writes the
  disabled set with `setDisabledExtensions` (known ids whose override is false),
  a re-run toggles each changed extension live (`core.shell.toggleExtension`);
  a remote provider is saved (`ipcBridge.saveProviderConfigs`, replacing the same
  type) and empty slots routed to it; the webhook (`setWebhookUrlDirect` on
  first run, else `saveWebhookUrl`); the update preference; `setSetupComplete({
  persona, workflow, enabledExtensions, hasLlm, hasWebhook })` (on first run
  this activates extensions and awaits it); then the chosen add-ons a fresh
  install lacks are downloaded and hot-installed (the wizard's `pendingAddons()`
  through [WizardAddons](WizardAddons.md), progress "Downloading <name> (i of n)…";
  after activation because an add-on's required extensions must be active, and
  before the slots so the add-ons' own slots are routed too); then empty slots are routed to the
  local model (`core.llmServer.local`); then the [landing](WizardLanding.md).
  "All set. Launching LumaBrowser…", and teardown after 550 ms. When an add-on
  could not be added, setup still completes, the status reads "Set up, but could
  not add <name> (<reason>). Add it later from Settings → Extensions." and the
  teardown waits 6 s. A failure reports
  "Setup hit an error: ..." and turns Next into Retry. Status goes to the review
  step's summary section (`statusTone`, `statusText`, shown in `#setupDoneStatus`),
  or the footer progress text when reached through Skip; the update preference
  is the summary's `autoUpdate`.

## Globals

Reads `window.electronAPI`, `window.ipcBridge`, `window.llmSlotAPI`.
