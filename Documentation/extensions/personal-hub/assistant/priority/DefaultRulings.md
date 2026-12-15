# DefaultRulings

`extensions/personal-hub/assistant/priority/DefaultRulings.js`

The product's neutral starting rubric (P8: about no one in particular), shipped as data and following the severity order: a confirmed outage interrupts, anything less waits for the debrief (P2: a report that is not confirmed never breaks focus by itself), something that needs the user right now interrupts only when it comes from a priority contact, spam is dropped, and a problem someone else should take offers delegate first. A user's profile and corrections are more specific and win over these.

## Methods

- `static list()`: The default rulings as Ruling models (origin Default).
