# TriageService

`extensions/personal-hub/assistant/triage/TriageService.js`

Triage and evidence gathering (workstream B): turns an InboundItem into a TriageResult: severity, message kind, who is needed, the evidence the pluggable investigators find, and whether detail is still needed (so the reply layer can ask the sender). See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; B fills in this class):
  triage(item, { incident?, context? }) -> Promise<TriageResult>
    Classifies through AssistantModel with the ClassifyItem judgement (rules without a model); runs every
    Investigator whose appliesTo(item) is true and adds its evidence; an investigation that confirms an outage
    raises SuspectedOutage to ConfirmedOutage; a machine report (sourceKind not Person) is evidence by itself. Sets
    needsDetail when the evidence is not enough; askedSender stays false (E sets it by asking). Stores the result,
    emits ItemTriaged { triage, item }.
  retriage(itemId, { newItem? }) -> Promise<TriageResult>: triage again when new information arrived on the same
    thread or incident (a new result; the old one is kept). Emits ItemTriaged.
  latest(itemId) -> TriageResult | null
  markAsked(itemId) -> TriageResult: records that the sender was asked for detail (E calls it after a send).
Never: decides an outcome, sends a message, or blocks on a model without the rules' answer.
```

## What one triage does

1. **Classify.** [ClassifyItemJudgement](../judgement/ClassifyItemJudgement.md) through AssistantModel: the model reads the content when one is available; [ClassificationRules](ClassificationRules.md) answer otherwise (`method` says which).
2. **Investigate.** Only when the reading is a problem (message kind Problem, or Degraded or worse): every investigator whose `appliesTo` is true runs side by side through [InvestigationRound](InvestigationRound.md). An investigator that fails, throws or runs past `investigationTimeoutMs` is never fatal; a Note evidence records that its check could not run.
3. **Gather evidence.** [TriageEvidence](TriageEvidence.md): earlier results of the item, the machine source's own evidence, the sender's newer message, an incident already confirmed, the investigators' findings; each piece once.
4. **Settle.** [TriageVerdict](TriageVerdict.md): an outage is confirmed only on evidence (an investigator's finding, a machine source that states a system's condition, a confirmed incident, or an earlier confirmation of the same item), never on wording and never because several messages arrived. A model answer of ConfirmedOutage for a person's message is held to SuspectedOutage, and for one event of a machine feed (an exception feed entry) to Degraded ([MachineSignal](MachineSignal.md)). An unconfirmed outage needs detail (with questions) unless the sender already answered; a machine item or a confirmed outage never does.
5. **Store and announce.** A new row in `hub_assistant_triage`, then ItemTriaged `{ triage, item, supersededId }` (`supersededId`: the result this one replaces, null on a first triage).

## Re-triage

`retriage(itemId, { newItem, incident?, context? })`:

- `newItem` with the item's own id replaces what the item said.
- `newItem` with another id (the sender's answer on the same thread) is read beside the original: the model and the rules see both, and the newer one wins where they differ ("never mind, it is back up" lowers it to Informational; "nobody can log in" with matching exceptions raises it to ConfirmedOutage). It is kept as Message evidence.
- Evidence accumulates; `askedSender` carries over; a result is always timed after the one it supersedes, so `latest` is the newest.

## Construction

`constructor({ triage, items, investigators = [], model, judgement = new ClassifyItemJudgement(), bus, now, people = null, investigationTimeoutMs = 20000 })`

- `triage`: TriageRepository; `items`: InboundItemRepository (read only, for the original of a re-triage).
- `investigators`: Investigator list (see Wiring).
- `model`: AssistantModel; `judgement`: the ClassifyItem judgement (default ClassifyItemJudgement).
- `bus`: AssistantEventBus; `now()` returns a Date.
- `people(item)`: optional, `[{ id, name, title }]` of the people who could take an item, so the "who is needed" read can name a contact (`whoIsNeeded: Other`, `neededContactId`). Without it, Other is only given by a model with no contact id.
- `investigationTimeoutMs`: the limit for each investigator.

## Methods

- `triage(item, { incident, context })`
- `retriage(itemId, { newItem, incident, context })`
- `latest(itemId)`
- `markAsked(itemId)`: updates the latest result in place (`askedSender: true`); throws when the item has no result.

## Wiring

For integration (H):

- **Construct** once the assistant is enabled:
  ```js
  const settings = assistantSettingsRepository.load();
  const mcp = context.extensions['mcp-connector'];          // needs 'ext:mcp-connector' as an optional dependency
  const callTool = (toolName, args) => {
    const manager = mcp && mcp.getManager();
    if (!manager) return Promise.reject(new Error('the MCP Connector is not active'));
    return manager.callTool(toolName, args);
  };
  const { investigators, problems } = McpConnectorInvestigator.fromSettings(settings.investigators, {
    callTool, now, contextName: (contextId) => contextService.get(contextId)?.name || '',
  });
  problems.forEach((problem) => logger.warn(`assistant investigator skipped: ${problem}`));
  const triage = new TriageService({
    triage: new TriageRepository(db), items: new InboundItemRepository(db), investigators,
    model: assistantModel, bus, now, people: (item) => contactsOfContext(item.contextId),
  });
  ```
  `manifest.js` needs `'ext:mcp-connector': { reason: 'Triage investigators read recent errors through connected MCP servers' }` under `optional`. Rebuild the investigators when `assistant.settings` is saved.
- **`people(item)`** must list only contacts in the item's own context (`item.contextId`), so a first name that matches someone in another company never turns into "someone else is needed".
- **Signal nature**: machine items should carry `signalNature` (I fills it in at intake from the source tag). An item with no nature and no outage-level claim is read as one event.
- **Subscribe**: `ItemCorrelated` -> `triage.triage(item, { incident })` unless the item attached without changing the picture; when it did change the picture, `triage.retriage(incident's item id, { newItem, incident })`. A sender's answer on a thread whose item needs detail -> `triage.retriage(originalItemId, { newItem })`.
- **Emits**: ItemTriaged `{ triage, item, supersededId }`; A decides on it, E asks the sender when `triage.needsDetail` and then calls `markAsked(itemId)`.
- **No UI, no routes, no MCP tools** of its own. The investigator settings are edited as part of `assistant.settings` (a settings row or the profile import can write them; nothing in B draws them).
- **Startup / shutdown**: nothing beyond construction.

## Investigator settings

`AssistantSettings.investigators` (an addition) lists the user's MCP investigators. Each entry is an [McpInvestigatorConfig](McpInvestigatorConfig.md). An example with invented names, for a user whose monitoring server is connected in the MCP Connector as "Example Monitor":

```json
{
  "investigators": [
    {
      "id": "example-exceptions",
      "label": "Recent exceptions",
      "contexts": ["Example Co"],
      "systems": [],
      "tool": "mcp__example_monitor__list_exceptions",
      "args": { "since": "{since}", "limit": 50 },
      "lookbackMinutes": 60,
      "read": { "list": "exceptions", "text": ["type", "message"], "time": "occurredAt", "url": "link" },
      "minimumFound": 1,
      "maxEvidence": 5
    }
  ]
}
```

The same block can sit under `settings` in an assistant profile file. The tool name is the one LumaBrowser lists for the connected server (`mcp__<server>__<tool>`). Only read-only tools belong here.
