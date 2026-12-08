# RunOptions

`core/llm-server/agent/RunOptions.js`

The options of one `AgentRunner.run` call with defaults applied.

## Methods

- `RunOptions.normalize(options)`: `DEFAULTS` overlaid with every option that is
  not `undefined` (an explicit null is kept), plus `maxParallel`
  (`ToolConcurrency.resolveMaxParallel(maxParallelToolCalls)`) and `lazy`
  (`(lazyTab || noBrowser) && tabId == null`).

## Options

| Option | Default | Meaning |
|---|---|---|
| `prompt` | | the task |
| `priorTurns` | null | prior `{role, content}` turns sent as real messages |
| `tabId` | | use this tab; never created or closed |
| `autoCloseTab` | true | close a tab the run created |
| `includeScreenshot` | false | attach a final screenshot data URL |
| `maxIterations` | 15 | loop cap |
| `maxParallelToolCalls` | 1 | read-only pool size; 1 disables batching |
| `timeout` | 300000 | model wall clock in ms; 0 or Infinity for none |
| `onToolResultEvicted` | null | told `{tool, params}` when a result is dropped |
| `compactionCarry` | null | `(head, recent) => text` a compaction carries out of the messages it summarizes |
| `compactionCheckpoint` | null | `{ load, save }` for the conversation's [CompactionCheckpoint](CompactionCheckpoint.md) |
| `finalCheck` | null | `() => text or null`, asked once when the model gives its final answer ([FinalAnswerGate](FinalAnswerGate.md)) |
| `awaitsLaterResult` | null | `() => boolean`: the run started work that reports back later (a background task), so the gate's "you announced it, now do it" nudge is skipped ([FinalAnswerGate](FinalAnswerGate.md)) |
| `nativeTools`, `nativeToolsTokens` | false, 0 | schema cost taken out of the budgets |
| `tools` | | allow-list of tool names |
| `systemPromptAppend`, `systemPromptOverride` | | see AgentSystemPromptBuilder |
| `systemRole` | null | the role text that opens the system prompt in place of the stock one |
| `label` | null | AI Activity panel label |
| `promptExperiments` | null | eval-only prompt block drops |
| `onEvent`, `onWorkTab`, `shouldAbort` | | progress sink, tab hook, cooperative cancel |
| `lazyTab` | false | open the tab on first on-tab tool |
| `noBrowser` | false | no browser tools, no tab, browser-free prompt |
| `ctxPerSlot` | null | per-request window in tokens; sizes every budget |
| `resultSpill` | null | ToolResultSpill writer for over-budget results |
| `conversationId` | null | which background notices to relay |
| `stepNotices` | null | `() => [text]`: asked before every request, for news the model should read with its next message (the result of a background task that ended while the run was working); what it returns counts as delivered |
| `carriedReasoning` | null | `{charsPerStep, charsTotal}` override |
| `carryReasoning` | true | false: no reasoning notes on tool results or empty-reply nudges (a remote Claude refuses them) |
| `screenshotVision` | false | screenshots return pixels for the bridge |
