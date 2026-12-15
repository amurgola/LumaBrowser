# AssistantDoor

`extensions/personal-hub/assistant/AssistantDoor.js`

The assistant's one door for the UI, in two tiers (data in the class: `ALLOWED` lists every name, `SETUP` the
setup tier). `call(name, args)` serves the everyday tier; `setup(name, args)` serves both. Both answer
`{ success: true, result }` (the result as plain JSON) or `{ success: false, error }` in the service's own words.

## Tiers

| Service | Everyday tier (`call`, also `setup`) | Setup tier (`setup` only) |
| --- | --- | --- |
| AssistantSettingsRepository | load | save |
| StageService | snapshot, resolve | |
| FocusSessionService | start, takeBreak, resume, end, skip, advance | |
| WorkLogService | byDay | |
| DigestService | list | |
| DevicePush | listDevices | setDevice |
| RubricService | list, choices, setEnabled, setOutcome, remove, add | |
| ProfileImporter | read, plan | apply |
| ContactPriorityService | get, setByUser, infer | |
| SourceTagger | list | tag, untag |
| ReporterRegistry | list | register, revoke |
| CheckScheduler | list, kinds, entries | save, remove |
| SignalIntake | lastRejection | |
| TaskSignalsService | forTask | |
| Correlator | split, merge | |
| DelegationService | listWaitingOn, confirmDone, takeOver, draftFor, delegate, handOffPeople, setHandOffs | |
| ReplyService | personPage | savePolicy, setRepliesEnabled |

The setup tier is everything that decides what the assistant may send, who may report in, or what the host
fetches. The reply layer's send path (`ReplyService.reply`, `ReplySender`) and the device push are on neither tier.
On the everyday tier, `DelegationService.delegate` with ReachOut can message the person handed the task, but only
within the reply policy and the replies switch the owner set on the setup tier. `DelegationService.setHandOffs`
(whether a person is offered for hand-offs) is everyday: marking someone sends nothing by itself.

## Rules

- A name off the list: `The assistant does not offer "<name>".` Arguments must be a list of at most 8.
- A setup name through `call`: `SETUP_ONLY`, "This changes how the assistant is set up, so it is done in Settings >
  Hub > Assistant on the host computer."
- While off only `AssistantSettingsRepository.load` (either method) and `save` (through `setup`) answer, so it can be
  turned on; everything else: "The Hub assistant is off." (a plain sentence: the views show their own off note)
- After `AssistantSettingsRepository.save` or `ProfileImporter.apply` it calls `settingsSaved()` (the runtime turns
  on or off, reloads checks, rebuilds for new investigators).
- `static unwrap(reply)`: the result, or a thrown Error with the refusal's words (what a Dashboard call wants).
- `static names()`: every name on both tiers.

## How each caller reaches it

| Caller | Call | Tiers |
| --- | --- | --- |
| A Hub settings section in the settings tab (main window) | `this.call('assistant', name, args)`: IPC `ext.personal-hub.assistant` ([HubIpcHandlers](../HubIpcHandlers.md)) runs `api.assistantSetup`; the reply is `{ success, result }` or `{ success: false, error }` | both |
| The same section in the local Dashboard settings panel (and the People page's reply policy) | `host.call('assistantSetup', name, args)`: resolves to the bare result or throws the refusal | both; refused for remote devices |
| A Dashboard page or widget, local or remote | `host.call('assistant', name, args)`: resolves to the bare result or throws the refusal | everyday |

`assistant` is not a `settingsInvoke` panel channel: `settingsInvoke` runs for remote devices, and the channel serves
the setup tier. Core's [RemoteDashboardPolicy](../../../core/network-sharing/host/dashboard/RemoteDashboardPolicy.md)
runs `assistant` and refuses `assistantSetup` for remote devices.
