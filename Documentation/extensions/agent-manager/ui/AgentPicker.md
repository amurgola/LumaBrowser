# AgentPicker

`extensions/agent-manager/ui/AgentPicker.js`

## Methods

- `AgentPicker.pick(agents)`: a fixed `.cm-model-pop` (model-popover styles, `data-cm-overlay` so it hides when
  the tab flips to Setup) drawn as a [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md):
  "Chat with agent" and one option per agent (template `agentOption`: name, "N knowledge doc(s)" and the
  description, each shown only when there is one). `.cm-agent-pop` / `.cm-agent-opt` give the two-line rows
  their own padding and clamp the description to two lines. Anchored under the `.cm-side-mode` or `.cm-chip-mode`
  button for 'agent-chat' and kept 8 px inside the window, or centred near the top. Resolves the clicked agent,
  or null on an outside press or Escape; those listeners attach on the next tick so the opening click cannot
  dismiss it.

## Changes (2026-12-24)

`pick(agents, { editable })`: where `editable` is true, each agent's row has a gear (`[data-agent-edit]`,
"Edit <name>"). It closes the dropdown without starting a chat (the pick resolves null) and asks for that agent's
form on the Setup area's Agents tab ([AgentEditRequest](AgentEditRequest.md)).
[AgentChatClient](AgentChatClient.md) passes `editable` only on the desktop app (its `api.setup.invoke` bridge); the
shared web app loads the same dropdown but has no Agents tab, so it shows no gear.
