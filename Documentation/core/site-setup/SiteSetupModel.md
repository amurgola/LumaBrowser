# SiteSetupModel

`core/site-setup/SiteSetupModel.js`

The model a site setup would be carried out by: the chat's default model, with
the name shown to the user and whether it runs outside this computer.

## Methods

- `new SiteSetupModel({ getRouter })`: `getRouter()` answers the chat router,
  or `null` while the chat backend is not up.
- `current()`: `{ ref, label, remote }`, or `null` when no default model is set
  (also when there is no router or `listModels()` throws). `ref` is the
  router's `defaultRef`; `label` is the model row's `displayName`, else its
  `label`, else the ref. `remote` is false when the row is `isLocal` or
  `isHelper`, or, for a ref the list does not describe, when
  [ChatModelRef](../llm-server/chat/router/ChatModelRef.md) says it is local or
  the helper; every provider config (a cloud service, another computer on the
  network) is remote.

## Why

An offer with `agent` is only shown while `current()` answers a model, which is
the "is the LLM system set up on this device" check. `remote` exists because
what the model reads on the page is sent to wherever it runs: the island's plan
card says so before the user presses Start.
