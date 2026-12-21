# FrameworksTemplates

`core/llm-server/ui/js/setup-ui/frameworks/FrameworksTemplates.js`

The ResonantJs markup of the Frameworks card ([RuntimesCard](../runtimes/RuntimesCard.md)'s view over `#runtimesBody`), drawing the state of [FrameworksCardModel](FrameworksCardModel.md).

## Markup

- `MARKUP`: the loading line ([SetupTemplates](../SetupTemplates.md)`.CARD_LOADING`, shown until the card's first draw), the error line, then (hidden while there is an error or the loading line) the model-stopped notice, the format default pickers (`.fw-formats`, hidden without any), the frames (`fwFrame`, `fwNone` when empty), the Catalogue fold (`details[data-fold-key="llm.runtimeCatalogue"]`, "3 frameworks", hidden with nothing to install) holding the catalogue groups and the "Where these come from" callout, and the callout on its own when there is no Catalogue.
- `FRAME` (`fwFrame`): `section.fw-frame[data-framework]` with the head (`.fw-name`, `.fw-loads`, the "In use" chip `.fold-chip.is-current`, the build name or the build select `#fw-<id>-build[data-fw-active-build]` calling `activeBuild`), the Options fold (`data-fold-key="llm.fw.<id>.options"`, chips, settings rows; hidden without options) and the Builds fold (`data-fold-key="llm.fw.<id>.builds"`, `[data-fw-builds-meta]`, runtime rows). Each fold reports its `toggle` to the view (`optionsToggled`, `buildsToggled`), which writes the frame's `optionsOpen` or `buildsOpen`: the frame is drawn again whenever something inside it changes, and a fold that did not report would be put back to what the frame last knew.
- `CATALOGUE_GROUP` (`fwCatalogueGroup`): `.fw-catalogue-group[data-catalogue-framework]` with its head and `.fw-catalogue-rows` of runtime rows.
- `REPO_LINK` (`fwRepoLink`): a `button.src-link` calling `openLink`, parted by " · ".
- `TEMPLATES`: these plus [DefaultsTemplates](../defaults/DefaultsTemplates.md) (settings rows) and [SetupTemplates](../SetupTemplates.md) (runtime rows), and `fwNone`.

Runtime rows are listed straight in their folds; setup.css gives the first row of a catalogue group its top border.

## Globals

None.
