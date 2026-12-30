# HostOnlyTools

`core/llm-server/chat/router/HostOnlyTools.js`

The tools only this computer's own user may put in a model's hands: the `terminal_*` tools, the `android_*`
tools ([extensions/android](../../../../extensions/android/AndroidExtension.md)) and the `ssh_*` tools
([extensions/ssh](../../../../extensions/ssh/main.md), which sign in to the user's servers with the user's own keys
and passwords). A turn run for
someone else (a paired Network Sharing client, the web app, the local API) is not interactive, so nothing would ask
before a command ran in a terminal here, or before a tap acted in an app on a device that holds its owner's
accounts. [ProxyTurns](ProxyTurns.md) passes `isHostOnly` as the run's `withholdTools`,
and `RunToolSet` then never allows, offers or lists those tools, whatever the host's allow-list says.

The `files_*` tools ([FilesMcpTools](../../../files/FilesMcpTools.md)) are withheld the same way: they read any file
this computer's user can.

So are the `moonlight_*` tools ([extensions/moonlight](../../../../extensions/moonlight/MoonlightExtension.md)): a
remote computer opened through Moonlight is the user's own desktop, with everything they are signed in to there.

## Methods

- Static `isHostOnly(toolName)`. Static `PREFIXES`.

## Named tools

`HostOnlyTools.NAMES` holds the LoRA training tools (`train_lora`, `lora_training_status`,
`cancel_lora_training`, `apply_lora`): training reads folders on this computer, holds its
graphics card for hours and rewrites model manifests, so a turn run for someone else never gets them.

It also holds two tools of the [3D Models add-on](../../../../extensions/models-3d/Models3dExtension.md):
`show_3d_model` reads a 3D file by its path and can open a tab here, and `generate_3d_model` reads a picture by its
path and holds the graphics card for minutes. The add-on's `design_3d_part` is not host-only: it only builds the code
it is given.
