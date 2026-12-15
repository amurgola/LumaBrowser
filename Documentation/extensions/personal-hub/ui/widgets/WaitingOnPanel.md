# WaitingOnPanel

`extensions/personal-hub/ui/widgets/WaitingOnPanel.js` (ES module)

The board's Waiting on overlay: [HubBoardWidget](HubBoardWidget.md) puts its quiet text action in the head (while the assistant is on), and the action lays [WaitingOnView](WaitingOnView.md), the tasks the user handed to someone, over the board. No count on the action, no badge.

## Behaviour

- `ACTION` (static markup): `button.hub-row-action.hub-waiting-open`, `Waiting on`, for the board's view. It binds `assistantOn` (not displayed while off), `waitingOpen` (`aria-expanded`) and the `toggleWaiting` handler, which calls `toggle(button)`.
- `new WaitingOnPanel(root, host, { onToggle })`: `onToggle(open)` runs on open and close, so the board keeps `waitingOpen` in its view state.
- `toggle(opener)`: opens the overlay, or closes it when open; `opener` gets the focus back on close.
- `open()`: appends `div.hub-detail[role=region][aria-label="Waiting on"]` to the board's root and, once [AssistantTier](../AssistantTier.md)`.isOn` answered, mounts a ResonantView in it: `ON_MARKUP` (a `.hub-waiting-panel` the [WaitingOnView](WaitingOnView.md) mounts in, with `onClose`), or `OFF_MARKUP` when off (its own head and one [AssistantOffNote](AssistantOffNote.md) `TEMPLATE` row, `OFF_TEXT`: `The assistant is off. Tasks you hand off wait here once it is on.`). The close button ([HubWidgetTemplates](HubWidgetTemplates.md) `closeButton`) ends the head and takes the focus.
- `close()`: on the close button, Escape or the action; disposes the view, removes the overlay and gives the focus back to the opener.
- `isOpen()`.

## Host calls

Through the view: `assistant` (`DelegationService.listWaitingOn`, `confirmDone`, `takeOver`), and `AssistantSettingsRepository.load` for `isOn`.

Listed in the manifest's `dashboard.assets`.
