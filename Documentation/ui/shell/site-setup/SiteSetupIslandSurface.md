# SiteSetupIslandSurface

`ui/shell/site-setup/SiteSetupIslandSurface.js`

The site-setup island as the data the chrome overlay draws for each thing it can
show (`setupPill`, `setupRunning` and `setupCard` surfaces, see
[OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md); templates in
[OverlaySetupTemplates](../../../core/browser/ui/overlay/OverlaySetupTemplates.md)).
Every button names an action; [SiteSetupIsland](SiteSetupIsland.md) answers them.
Text from the offer and the run is data, written as text by the overlay.

## Methods

- `SiteSetupIslandSurface.build(state, expanded, room = DEFAULT_ROOM)` ->
  `{ surface, width, estHeight, maxHeight, focusable }`. `state` is what main sent for the
  tab ([SiteSetupService](../../../core/site-setup/SiteSetupService.md));
  `expanded` opens an offer into its plan; `room` is the height the page
  leaves for the island. `focusable` is true only for a card with a text box,
  and is passed to the overlay layer so the box can take the keyboard. A card
  with a box carries `draft: ''` and `submitAction: 'setup-submit'`; the overlay
  keeps what the user typed while the same card is re-sent.

| Phase | View | Buttons (actions) |
| --- | --- | --- |
| `offer`, folded | pill: label and who offers it | the pill itself `setup-open`, Dismiss icon `setup-dismiss` |
| `offer`, expanded | card: label, "Offered by", summary, numbered steps, warnings, who carries it out | Start `setup-start`, Not now `setup-collapse`, Don't offer here `setup-dismiss` |
| `running` | pill: spinner, label, activity | Stop icon `setup-stop` |
| `needs-user` | card "Your turn", its edge pulsing in the accent colour: why the last typed answer was refused (if one was), the question, and, when the setup takes typed input, a labelled text box | Submit `setup-submit` (also Enter in the box), I'm there, continue `setup-continue`, Exit `setup-stop` |
| `done` | card: label and the closing message | Close `setup-close` |
| `failed` | card "The setup did not finish" with the message | Try again `setup-retry`, Close `setup-close` |

The pill is `PILL_WIDTH` (344) wide and `PILL_VIEW_HEIGHT` (70) tall with its
margins, a card `CARD_WIDTH` (444). The plan card's body (summary, steps,
warnings, who carries it out) is as tall as its content up to `PLAN_BODY_MAX`
(460), and never taller than `room - PLAN_CHROME` (150 for the margins, title,
source line and buttons), with `PLAN_BODY_MIN` (80) as the floor: on a tall
page everything shows at once, on a short one the body scrolls and the
buttons stay in view.

For an offer with a model, the plan card ends with "Carried out by X on this
computer." or "Carried out by X, which runs outside this computer: what it
reads on the page is sent to it."

Under `prefers-reduced-motion` the spinner and the pulse run at 2.4 s a cycle
instead of stopping, as the app's other loading marks do
(`luma-components.css`).

## Why

- The "Your turn" card gives the user three ways on: type what the step
  produced (a token they created themselves), say they got the page to where
  it should be (a sign-in, a CAPTCHA, a control the model could not find), or
  leave. The pulse is the same call for attention the desktop integration
  uses when it waits for the user.
- A spinner that stands still reads as a hang. On a system that asks for
  reduced motion (this one does) the first build stopped it outright.
- The plan card lists the same steps the model is given, so the user agrees to
  exactly what will happen, and it names the model and where it runs before
  Start.
- Styling follows the Notices contract: a level 2 surface (`--surface-pop`),
  tint and words for warnings and failures (`--warning-dim`, `--danger-dim`),
  no dots, a stroked close icon for Dismiss, 1.75 stroke icons.
- The shadow is a tight one of its own, not `--shadow-pop`: the layer is a
  native view that clips at its edge and takes every click inside it, so its
  margins (`PAD_TOP` 10, 14 at the sides, `PAD_BOTTOM` 16) are only as wide as
  that shadow needs. The full pop shadow was cut off into a visible grey box
  in the first live run (2026-12-04), and margins wide enough for it would
  have blocked clicks on the page around the island.
- The warnings and the model line must not hide below a scroll: they are what
  the user agrees to (a token that may be regenerated, a model that runs
  elsewhere). Hence the body sized from the page's height.
