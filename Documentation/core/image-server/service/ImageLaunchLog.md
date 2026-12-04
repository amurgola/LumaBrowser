# ImageLaunchLog

`core/image-server/service/ImageLaunchLog.js`

The one console line an image slot launch prints.

## Methods

- `ImageLaunchLog.line({ role, modelId, placement, profile, vaeTiling, cpuOnly, clipNote, runtimeNote?, int8Weights?, sageNote? })`
  `[image-server] <role> model "<id>"` followed, in order, by
  ` → CUDA device <d>`, ` as <backendDevice>` (a Vulkan build's own name for that
  card, `vulkan1`), ` (auto-fit split, budgets <b>)` (several cards) or
  ` (VRAM budget <b>, card shared)` (one card under a budget),
  ` (resident, VAE tiling on|OFF)` (edit-class or Wan video, not offloaded),
  ` (VAE tiling on|OFF)` (Wan video, offloaded), ` (CPU weight-offload on)`,
  ` (CPU runtime, no GPU placement)`, ` (<clipNote>)`, ` (<runtimeNote>)`
  ([PreferredImageRuntime](PreferredImageRuntime.md)'s swap), ` (INT8 weights)`
  (the launch runs the INT8 copy of the diffusion weights), ` (<sageNote>)`
  ([SageAttentionPolicy](SageAttentionPolicy.md)'s verdict), each only when it applies.
