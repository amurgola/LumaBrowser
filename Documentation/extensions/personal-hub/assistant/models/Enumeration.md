# Enumeration

`extensions/personal-hub/assistant/models/Enumeration.js`

Base of the assistant's small enums: a fixed list of string values (ALL, in the order that matters for the enum) with a membership check and a check that throws, so every model validates its enum fields the same way.

## Methods

- `static has(value)`
- `static require(value, label = this.name)`: value, or throws naming the field (label) and the allowed values.
- `static requireList(values, label = this.name)`: A list of values, each checked; a non-array throws.
