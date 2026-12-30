# Models3dToolCalls

`extensions/models-3d/tools/Models3dToolCalls.js`

Routes a 3D tool call to the service that does it and wraps the answer as an MCP tool result.

## Methods

- `bind({ designer, shower, generator })`: a [PartDesigner](../cad/PartDesigner.md), a
  [ModelShower](../assets/ModelShower.md) and a [ModelGenerator](../engine/ModelGenerator.md); `null` unbinds them.
- `handle(toolName, args, opts)`: one text part, with `isError: true` for a failure. Never throws: an unknown tool, a
  service that throws and a call while nothing is bound ("The 3D Models add-on is not active.") are answered as errors.

The tools come from their own entry file, separately from `activate`, so a call can arrive while nothing is bound.
