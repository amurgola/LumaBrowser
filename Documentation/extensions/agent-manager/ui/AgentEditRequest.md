# AgentEditRequest

`extensions/agent-manager/ui/AgentEditRequest.js`

The hand-off from the chat page's agent dropdown ([AgentPicker](AgentPicker.md)) to the Setup area's Agents tab
([AgentsTab](AgentsTab.md)): "edit this agent". The two sides are separate script bundles on one page (the chat-page
bundle and the Setup-tab bundle), so the request travels through the page's session storage and a window event, not
a shared object. Both bundles list this file in their `assets` in the manifest, or the asset gate would not serve it.

## Methods

All static.

- `ask(agentId, win = window)`: stores the id (`KEY`), shows the Agents tab and fires `EVENT` (`luma-agent-edit`) on
  the window. The tab is reached through the page's own deep link, `#setup/agent-manager` (`SETUP_HASH`): setting the
  hash makes the page switch to Setup on that tab. When the hash is already that one it would not change, so a
  `hashchange` is dispatched instead.
- `take(win = window)`: the id waiting to be edited, once (it is removed as it is read); null when nothing waits.

## Why storage and an event

The Agents tab mounts the first time it is shown, which can be after the request: a tab that mounts later finds the
request in storage. A tab already mounted hears the event.
