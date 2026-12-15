# FocusStyles

`extensions/personal-hub/ui/focus/FocusStyles.js`

The `hub-fx-*` stylesheet of the focus screen, injected once (`ensure(doc)`) beside [HubWidgetStyles](../widgets/HubWidgetStyles.md). Built to be read from two metres away on a side monitor: the design scale is magnified as a whole on wide windows (`zoom` 1.35 from 1100 px, 1.6 from 1700 px), the task title has one display size (`--text-xl` times 1.8), spacing is generous, the surfaces are the navy tokens, and the accent appears only on the one primary button and the focus ring. Nothing animates; the only transitions are the hover colours of the design system. In full screen the element keeps the page background.
