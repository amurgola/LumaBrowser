# OverlaySignInTemplates

`core/browser/ui/overlay/OverlaySignInTemplates.js`

The HTTP sign-in prompt as ResonantJs templates, registered by [OverlayView](OverlayView.md): the card
(`surface:signIn`) and a saved login's row (`signInLogin`). It is a permission card (`bd-perm`) with text boxes; its
own rules are the `.bd-auth*` ones in `css/overlay-prompts.css`. Unlike the other cards its buttons answer to a click,
not mousedown: the layer keeps the keyboard, so Tab, Space and Enter work on them. Fields are in
[OverlayUi](OverlayUi.md).
