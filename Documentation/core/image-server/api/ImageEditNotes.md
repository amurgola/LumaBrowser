# ImageEditNotes

`core/image-server/api/ImageEditNotes.js`

The plain lines an `image_edit` reply carries beyond the render: the canvas
and frame, the img2img fallback and its strength, the mask's and the
outpaint's summary clauses (from `EditRegion.summary` and
`EditOutpaint.summary`, as standalone notes), region steps, the keep step
(`ImageEditPlanner.keptNote`), references used, dropped or ignored, and frames
the route could not honour.

## Methods

- `of(plan, finished)` (static): `string[]` from an
  [ImageEditPlanner](../../llm-server/chat/bridge/tools/media/ImageEditPlanner.md)
  plan and its finished image.
