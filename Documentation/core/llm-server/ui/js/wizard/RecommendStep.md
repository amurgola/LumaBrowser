# RecommendStep

`core/llm-server/ui/js/wizard/RecommendStep.js`

Step 4: asks `recommendModel(answers)`, then shows the pick (label, quant, size, context, runtime, rationale, hardware, CPU-only or spill warning), the HF search and URL paste, models already on disk, the storage line, the [Writing help](WritingHelpChoice.md) switch and "Download & set up".

## Methods

- `RecommendStep.render(wizard)`; `RecommendStep.pane(rec, hw, { advanced, search, actions })`: the recommendation as a `rec` pane keyed `recommend`. With a search entry ([HfSearchPanel](HfSearchPanel.md)) the advanced fold holds the search and the URL field; without one (the first-run window's [LlmRecommendPane](../../../../shell/ui/wizard/llm/LlmRecommendPane.md)) it reads "Advanced: use a specific HuggingFace model" with the URL field only.

## Globals

None.

## Notes

Bug fixed: the hardware line was escaped twice, so a GPU name with "&" showed "&amp;amp;" (test "the recommendation shows the pick, the hardware once escaped").
