# DigestSchedule

`extensions/personal-hub/assistant/pulse/DigestSchedule.js`

Runs each digest slot once. At a tick it finds the latest slot of the user's digest times (by [PulseClock](PulseClock.md)); a slot already recorded and no longer Pending is done. Otherwise it emits DigestDue (only the first time a slot is seen) and lets DigestService build and deliver it. A daytime slot that was missed (the app was closed) is caught up at the next tick; the last slot of the day only within 5 minutes, so nothing reaches the user in the quiet night.

## Construction

`constructor({ digests, records, settings, bus })`: DigestService, DigestRepository, AssistantSettingsRepository, the bus.

## Methods

- `runDue(moment)` -> the slot's ISO time when one ran, else null.
