# RoleplayChatMode

`extensions/roleplay-mode/ui/RoleplayChatMode.js`

The `roleplay` chat mode's page hooks, registered on `window.LumaChatExt`: the setup form and the opening turn, restart, the gear section, the cast roster, each reply's body (attributed dialogue) and extras (picture, world update, controls), and the server's live events (pictures, progress, world updates). Remembers per reply what is in flight, so a turn the chat shell re-renders shows it again.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `RoleplayChatMode.install(win)`: injects the page assets ([RoleplayPageAssets](RoleplayPageAssets.md)) and registers the mode; returns null (and logs `[roleplay] LumaChatExt not present`) when the registry is missing. Called by [chat-ui](../chat-ui.md).
- `descriptor()`: the mode descriptor (`holdUntilReaction: true`).
- Hooks: `openSetup` (inline or modal schema form from [SetupSchema](SetupSchema.md)), `startConversation`, `onRestart`, `onOpenConversation` (follows the thread through [StoryStore](StoryStore.md)), `onModelPicked`, `applyTheme`, `renderGear` ([GearSection](GearSection.md)), `decorateComposer` ([RosterView](RosterView.md)), `renderTurnExtras` ([TurnBodyView](TurnBodyView.md), [TurnExtrasView](TurnExtrasView.md), [UserTurnActions](UserTurnActions.md)) and `onChatEvent` (`mode:image`, `mode:progress`, `mode:activity`, `mode:world`).
- A body is rendered once per content (`data-rp-rendered`); the world event applies a new background only on a scene change.
