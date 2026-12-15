# AssistantRuntime

`extensions/personal-hub/assistant/AssistantRuntime.js`

The focus assistant inside the running Hub. While `AssistantSettings.enabled` is on it builds every service on a
fresh [AssistantEventBus](events/AssistantEventBus.md) (through [AssistantServices](AssistantServices.md)),
subscribes the event flow ([ItemFlow](ItemFlow.md), [AnswerFlow](AnswerFlow.md), [FocusFlow](FocusFlow.md),
[HubChangeFlow](HubChangeFlow.md)), relays every bus event to the renderers as `assistant.<EventName>`, registers the
raw device relay gate ([RawRelayGate](../../../core/network-sharing/host/events/RawRelayGate.md) asking
`DevicePush.mayRelayRaw`) and starts the checks and the pulse. Turning it off, or the Hub deactivating, stops all of
it. Nothing is built, timed, subscribed or gated while it is off. Built by
[PersonalHubExtension](../PersonalHubExtension.md), which only creates, starts and stops it.

## Construction

`new AssistantRuntime({ db, hub, announce, now, relayGates, seams, log })`:

- `db`: the Hub's DatabaseService.
- `hub`: the Hub's parts as [AssistantServices](AssistantServices.md) takes them, plus `setFocusTask(taskId)` (the
  Hub's task in hand) and `board` (for synced sources).
- `announce(type, payload)`: the Hub broadcast.
- `relayGates`: `{ register(gate) -> unregister }` (core's RawRelayGate) or null.
- `seams`: what tests replace (`model`, `channelAdapters`, `publish`, `listPaired`, `timers`, `source`).
- `log(line)`: one line per failed step; defaults to `console.error`.

`door` (an [AssistantDoor](AssistantDoor.md)) always exists, so the settings can be read and saved while off.

## Methods

- `start()`: starts when the settings say on and it is not running; idempotent. A build that throws is logged
  (`could not start: ...`), everything is stopped again and the Hub works without it. Starting runs, each as its
  own logged step: `ContactPriorityService.inferUnset`, `CheckScheduler.load(settings.checks)` (problems logged),
  `CheckScheduler.start`, `AssistantContextKeeper.refresh`, `HeldSourceCatchUp.run` (held items never read at their
  source are read once and triaged again; stored arrival titles are brought in line, see
  [HeldSourceCatchUp](signals/HeldSourceCatchUp.md)), `PulseService.start`, then the cold-start next-task offer
  once the first pulse tick has settled.
- `stop()`: stops the pulse and the checks and runs every detacher in reverse (subscriptions, the relay gate).
- `isOn()`, `services()`: the running services by class name, or null.
- `settingsSaved()`: after a save through the door. Off stops; on while stopped starts; changed investigators
  rebuild (triage takes them at construction); changed checks reload. Then it broadcasts `assistant.SettingsSaved`
  with `{ enabled }` (on and off alike, not a bus event), so every window's views read their on or off state again
  ([AssistantTier](../ui/AssistantTier.md) `onChanged`).
- `fromNotification(arrival)`: hands a stored notification to `ItemIntake.fromNotification`; null while off.
- `hubChanged(type, payload)`: a Hub broadcast, carried into [HubChangeFlow](HubChangeFlow.md) while running.
- `signalIntake()`: the late-bound `{ report }` the report route and the `hub_report_signal` tool use. While off it
  throws code `UNREGISTERED` with "The Hub assistant is off, so it takes no reports." (the route answers 401).
- `idle()`: resolves when every flow step started so far has settled.
