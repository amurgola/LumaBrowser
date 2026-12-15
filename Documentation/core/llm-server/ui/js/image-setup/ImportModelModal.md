# ImportModelModal

`core/llm-server/ui/js/image-setup/ImportModelModal.js`

"Import custom image model": from a Hugging Face model page (recipe resolver, no name needed), a direct file URL or a local file, with the base architecture, a prompt style for bases that have profiles, and the Qwen and Anima notes. Closes on kickoff; progress shows in the Models card.

## Methods

- `open()` (ignored while open): shows the [ImportModelMarkup](ImportModelMarkup.md) template as a view and loads the prompt profiles. The form's values are the view's variables; the style options follow the picked base. Import shows "Starting…" and goes back to "Import" after a refusal. IPCs: `getPromptProfiles`, `pickImportFile`, `importModelFromRepo`, `importModelFromUrl`, `importModelFromFile`.

## Globals

None beyond ImageModal.
