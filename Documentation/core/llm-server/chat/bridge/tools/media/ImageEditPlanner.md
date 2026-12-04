# ImageEditPlanner

`core/llm-server/chat/bridge/tools/media/ImageEditPlanner.js`

Plans, words and finishes one image edit for every caller: the chat agent's
`edit_image` ([EditImageHandler](../handlers/EditImageHandler.md)) and the
`image_edit` MCP tool and `POST /api/image/edit`
([ImageApiService](../../../../../image-server/api/ImageApiService.md)). Each
caller resolves its own source, references and region (artifacts and painted
regions in a chat, base64 or local files from outside) and keeps the result
its own way (a new artifact version, or the bytes in the reply).

Extracted from `EditImageHandler` on 2026-11-29 so the outside API runs the
same model choice, edit route, canvas sizing, outpaint, region hold, prompt
wording and keep step as the chat.

## Methods

- `plan({ router, prompt, source, params, picks, region, references })`:
  resolves an [EditModelChoice](EditModelChoice.md) over `picks` (the caller's
  own `{ image?, edit? }` models, standing in for the Setup defaults), calls
  `references(max)` with the family's reference cap (the caller returns
  `{ refs: [{ id, use, content }], dropped, error? }`; its error stops the
  plan), prepares `region` (a painted-region record `{ id, mask, width,
  height, note?, coverage? }`) with [EditRegion](EditRegion.md), sizes the
  canvas with [EditCanvas](EditCanvas.md) and, for a reshape on an
  edit-capable choice, an outpaint ([EditOutpaint](EditOutpaint.md)).
  `params`: `frame`, `anchor`, `strength` (0..1, default 0.8 for the img2img
  fallback), `keepUnchanged`. Returns the plan (`choice`, `references`,
  `canvas`, `frame`, `extraRefs`, `srcBuf`, `region`, `outpaint`, `prompt`,
  `strength`, `frameIgnored`, `regionFrameIgnored`, `refsIgnored`,
  `keepUnchanged`, `regionSteps`, `refImages`) or `{ error }`.
- `request(plan, send)`: the ImageRouter request. Remote editor -> reference
  edit on slot `edit`; edit model -> its `modelRef` on slot `edit`; unified
  model -> reference edit on slot `generate` (with the caller's picked image
  model as `modelRef`); otherwise img2img (`initImage`, `strength`) on slot
  `generate`. A region or outpaint also rides as `initImage` with its grown
  `mask` at `REGION_EDIT_STRENGTH` (1.0), which holds an edit model to the
  area; a region asks for `regionSteps` when the family documents fewer.
  Extra references follow the source, named with
  `EditProfiles.referencePreamble` in the family's tag style; a region or
  outpaint appends its prompt hint.
- `finish(image, plan)`: the render put back onto the source: inside the
  region, into the outpaint's new space, or (a whole-image edit on an
  edit-capable choice, unless `keepUnchanged` is false) wherever it visibly
  changed ([EditDiffComposite](../../../../../image-server/region/EditDiffComposite.md),
  which adds `kept: { share, global }`); the raw render otherwise.
- `keptNote(kept)`: words what the keep step did (a share restored, or a
  whole-picture change kept whole).
- `modeOf(choice)`: `remote-editor`, `edit-model`, `unified` or `img2img`.
- `noReferences()`: the default `references` resolver (none).
- `DEFAULT_STRENGTH` (0.8), `REGION_EDIT_STRENGTH` (1.0).
