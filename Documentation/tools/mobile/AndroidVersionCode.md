# AndroidVersionCode

`tools/mobile/AndroidVersionCode.js`

The Android versionCode of an app version: `major * 10000 + minor * 100 + patch`, so 2.3.13 is 20313. Android
installs an update only when its code is not lower than the installed one, so the code has to rise with every
release; deriving it from the version does that without a counter to maintain.

Minor and patch get two digits each. A version whose minor or patch is 100 or more has no code (it would collide
with another version's) and is refused, as is anything that is not `x.y.z`
([VersionBumper.parse](../build/release/VersionBumper.md)).

## Methods

- `AndroidVersionCode.of(version)`: the integer code; throws for a malformed version or a component of 100 and up.
