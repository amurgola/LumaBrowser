# AssistantRecord

`extensions/personal-hub/assistant/models/AssistantRecord.js`

Base of the assistant's data models: a subclass declares its fields once (static FIELDS, built with the field helpers below) and gets validation of every enum and time field, defaults, a frozen instance, from() for a plain object or a hydrated row, toJSON() back to plain data and with() for a changed copy. Models hold data only.

## Construction

`constructor(values = {})`

## Methods

- `static from(source)`: An instance of this model from a plain object (or the instance itself).
- `static fromList(list)`: A list of instances from a list of plain objects.
- `toJSON()`
- `with(changes)`: A copy with some fields changed, validated again.
- `static requiredText()`: Required non-empty text.
- `static text(fallback = '')`
- `static optionalText()`: Text or null.
- `static time({ required = false } = {})`: An ISO time string (a Date is converted) or null; anything unparsable throws.
- `static number(fallback = 0)`
- `static optionalNumber()`
- `static flag(fallback = false)`
- `static optionalFlag()`: true, false or null (unset).
- `static oneOf(EnumClass, fallback = undefined)`: One value of an Enumeration; fallback undefined makes it required.
- `static optionalOneOf(EnumClass)`: One value of an Enumeration, or null.
- `static listOf(Kind = null)`: A list: of enum values (an Enumeration), of models (an AssistantRecord subclass), or of plain values (null).
- `static object()`: A plain object (copied), default {}.
- `static record(ModelClass, { required = false } = {})`: A nested model, or null when optional.
