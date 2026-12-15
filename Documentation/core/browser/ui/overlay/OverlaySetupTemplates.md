# OverlaySetupTemplates

`core/browser/ui/overlay/OverlaySetupTemplates.js`

The site-setup island as ResonantJs templates, registered by [OverlayView](OverlayView.md): the offer as a pill
(`surface:setupPill`), a setup in progress (`surface:setupRunning`, with a spinner) and a card for the rest
(`surface:setupCard`: title, source line, body parts `setupPart` / `setupPart:warning` / `setupPart:steps` with
`setupStep`, an optional text box bound to `draft` whose Submit and Enter send `submitAction`, and `setupButton`
actions). Icon buttons: `setupIcon` (the close cross) and `setupIcon:setup-stop` (the square). Fields are in
[OverlayUi](OverlayUi.md); styles in `css/overlay-site-setup.css`. Built in the shell by
[SiteSetupIslandSurface](../../../../ui/shell/site-setup/SiteSetupIslandSurface.md).

## Hover labels

Hover labels come from [OverlayTips](OverlayTips.md), never a `title`: an icon button shows its `name` (`tipName`; also its `aria-label`), the pill's open button "See what this does" (`tipFixed`; also its `aria-description`).
