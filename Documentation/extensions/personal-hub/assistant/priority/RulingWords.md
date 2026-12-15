# RulingWords

`extensions/personal-hub/assistant/priority/RulingWords.js`

The rubric in plain words, for the user (P7: the rubric is data, so it must also read as sentences): when a ruling applies, what it does, and where it came from, with contexts and people by name. The same words explain a decision ("why am I seeing this") and fill the Rulings section of Settings. Pure: names come in, sentences go out.

## Construction

`constructor({ context(id) -> name, person(id) -> name })`: a missing name reads as "a context that no longer exists" or "someone no longer in your contacts".

## Methods

- `describe(ruling)` -> `{ when, then, origin, note }`.
- `when(conditions)`: "A confirmed outage, in Northwind, after hours or at the weekend"; "Anything" with no conditions.
- `then(ruling)`: "Interrupts you, and offers to hand it to Sam first".
- `decision(outcome, outcomeRuling, actionRuling)`: the reason stored on a decision, "Goes in the next digest because it matches a confirmed outage, in Contoso, after hours or at the weekend (from your profile ruling R4)."
- `static sentence(text)` (first letter up), `static clause(text)` (first letter down, names left alone).

## Words

`SEVERITY`, `MESSAGE_KIND`, `TIME_WINDOW`, `FOCUS_STATE`, `SOURCE_KIND`, `WHO_IS_NEEDED`, `ORIGIN` (Built in, From your profile, Yours, From a correction), `OUTCOME`, and `REFUSALS`: `noEffect`, `interruptWithoutContent` ("A ruling that interrupts has to say what kind of message or how serious it is. Who sent it, or being a priority contact, is never enough on its own: what they write still decides."), `parkWithoutTime`, `delegateWithoutAction`.
