# RulingOrigin

`extensions/personal-hub/assistant/models/RulingOrigin.js`

Where a ruling came from, in precedence order for rulings of equal specificity: a one-tap correction, a ruling the user wrote, one imported from the user's profile, a product default.

## Values

`Correction`, `User`, `Profile`, `Default`

## Methods

- `static precedence(value)`: 0 wins over 1; a value outside the list ranks last.
