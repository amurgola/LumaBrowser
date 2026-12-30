# Template catalogue

What already exists to build UI from. Look here before writing markup: if the shape you need is in a table
below, use it; if two places are about to show the same shape, it belongs in one of these classes.
[Building UI](BuildingUi.md) says how the pieces are used, [UI patterns](UiPatterns.md) how they are put
together.

One row per class. The class's own page lists what each template reads from its row.

## Shared by every view

### Component markup: UiParts

[UiParts](../core/llm-server/ui/js/templates/UiParts.md) returns the markup of a `.luma-*` component as a
piece of a template. Arguments ending in `Expr` are expressions over the row or the view's variables;
`on` is a handler name; `prop` is the property the piece shows.

| Piece | Call | Draws |
|---|---|---|
| Button | `UiParts.button({ label, labelProp, on, tone, small, attrs, cls, iconHtml })` | `.luma-btn`; tone is `primary`, `ghost`, `danger` or `link`. One `primary` per view |
| Icon button | `UiParts.iconButton({ iconHtml, name, on, attrs, cls })` | A square button with only an icon; `name` is its accessible name |
| Switch | `UiParts.switch(prop, { name, title, on, attrs })` | `.luma-switch` bound two ways to `prop` |
| Checkbox | `UiParts.check(prop, { label, labelProp, on, attrs })` | A labelled checkbox bound to `prop` |
| Badge | `UiParts.badge(prop, toneExpr, attrs)` | `.luma-badge` with a tone class from the expression |
| Dot | `UiParts.dot(toneExpr, titleExpr)` | A status dot |
| Chip | `UiParts.chip(prop)` | `.luma-chip` |
| Progress | `UiParts.progress(percentExpr, { indeterminateExpr, cls, shownExpr })` | A progress bar, optionally indeterminate or hidden |
| Choice card | `UiParts.choice({ on, selectedExpr, cls, extra })` | A selectable card (`.luma-choice`), as the wizards use |
| Spinner | `UiParts.spinner({ large, cls })` | A spinner |
| Empty state | `UiParts.empty(text, { plain })` | The quiet line of an empty list |
| Callout | `UiParts.callout(prop, toneExpr)` | A tinted note |
| Caret | `UiParts.caret({ openExpr, on, name })` | The fold arrow of a collapsible row |

### The dropdown: SelectMenu

A dropdown has no piece of its own to call: write a native `<select>` (with `res-options`, or the `field:select`
and `tune:select` fields) and its opened list is drawn by [SelectMenu](../core/llm-server/ui/js/select/SelectMenu.md),
which each document installs once. The list's own templates (`selectRow`, `selectRow:group`, `selectEmpty`) belong to
[SelectMenuView](../core/llm-server/ui/js/select/SelectMenuView.md) and are not for other views.

### Templates on every view: UiTemplates

[UiTemplates](../core/llm-server/ui/js/templates/UiTemplates.md) is registered on every `ResonantView`, so
these names work in any markup with `res-use`.

| Template | Drawn from | Use |
|---|---|---|
| `badge` | `{ label, tone }` | A row's badges: `res-prop="badges" res-use="badge"` |
| `chip` | a string | A row's chips |
| `action` | `{ id, label, tone, title, disabled }` | Row buttons that vary per row; the view's `action` handler gets the entry |
| `menuItem` (kind `sep`) | `{ id, label, danger, disabled }` or `{ kind: 'sep' }` | A menu: `res-use="menuItem" res-use-by="kind"`; the `menu` handler gets the entry |
| `keyValue` | `{ label, value }` | Key and value lines |
| `stat` | `{ value, label }` | A number with its caption |
| `notice` | `UiTemplates.notice(notice, options)` | A notice with a title, lines, a list, an action and Dismiss |

### Typed forms: FieldForm and FieldTemplates

A form is a list of typed fields drawn by [FieldForm](../core/llm-server/ui/js/forms/FieldForm.md) from
[FieldTemplates](../core/llm-server/ui/js/forms/FieldTemplates.md). A new kind of field is one more
`field:<type>` template there, never a renderer of its own.

| Family | Types |
|---|---|
| `field` (every form) | text (the default), `secret`, `number`, `textarea`, `select`, `interval`, `bool`, `toggle`, `folder`, `button` |
| `field` (chat mode setup forms) | `assist`, `assist-area`, `group`, `section`, `repeater`, `image`, `charart` |
| `tune` (the compact rows of the Tune dialogs) | text, `number`, `select`, `section` |
| On its own | `intervalControl`: the every-N-minutes picker, also used by the extension kit's `IntervalPicker` |

## By feature

A feature's templates class holds the shapes several of its views draw. A view registers it in its
`templates` (`templates: { ...SetupTemplates.TEMPLATES }`) or takes a piece from it by name.

### Shell chrome and Settings

| Class | Holds | Templates it registers (kinds in brackets) |
|---|---|---|
| [OverlayMenuTemplates](../core/browser/ui/overlay/OverlayMenuTemplates.md) | The overlay's list popups as ResonantJs templates: a menu (items, separators, section headings), a bookmark folder's rows and the address bar's suggestions. | `surface` (menu, folder, suggestions), `menuRow` (twoLine, sep, heading), `folderRow`, `folderEmpty`, `suggestion` (navigate, search) |
| [OverlayPanelTemplates](../core/browser/ui/overlay/OverlayPanelTemplates.md) | The overlay's two panels as ResonantJs templates: the downloads popup (title with Clear, one row per download with its progress and actions, the way to the downloads page) and the notification dock's open list. | `surface` (downloads, dock), `menuRow` (dlTitle, download, note), `downloadAction`, `dockHead` (notif-minimise), `dockRow` (earlier), `dockEmpty`, `dockAction` |
| [OverlayPromptTemplates](../core/browser/ui/overlay/OverlayPromptTemplates.md) | The overlay's small cards as ResonantJs templates: the permission prompt, the save-password bubble, a toolbar button's hover label and the full screen hint. | `surface` (permission, vault, tip, hint), `permissionButton`, `vaultButton` |
| [OverlaySetupTemplates](../core/browser/ui/overlay/OverlaySetupTemplates.md) | The site-setup island as ResonantJs templates: the offer as a pill, a setup in progress as a pill with a spinner, and a card for everything else (the plan, a step handed to the user with an optional text box, the end). | `surface` (setupPill, setupRunning, setupCard), `setupIcon` (setup-stop), `setupPart` (warning, steps), `setupStep`, `setupButton` |
| [OverlaySignInTemplates](../core/browser/ui/overlay/OverlaySignInTemplates.md) | The HTTP sign-in prompt: a permission card with saved logins and username and password boxes. | `surface:signIn`, `signInLogin` |
| [OverlayZoomTemplates](../core/browser/ui/overlay/OverlayZoomTemplates.md) | The zoom badge's popup: minus, the percentage, plus and Reset in one row. | `surface:zoom`, `zoomPart` (out, in, reset) |
| [PaletteTemplates](../core/palette/ui/js/PaletteTemplates.md) | The search palette's ResonantJs templates and the entries they are drawn from: group labels, result rows (kind icon, highlighted title, subtitle, tag, current value or shortcut keys), the empty line, the "Dig deeper" row, and the parts of a dig answer. | `paletteEntry` (label, empty, dig), `paletteKey`, `answerPart` (cite) |
| [SetupWizardTemplates](../core/shell/ui/wizard/SetupWizardTemplates.md) | The first-run wizard's own markup: the modal frame (step rail, body, footer) and the parts only this window has (the feature switches, the webhook and remote provider forms, the review rows). | `setupWizardStep`, `setupWizardPanel`, `setupSection` (features, webhook, remote, summary), `setupExtRow`, `setupSummaryRow` |
| [AiActivityTemplates](../ui/shell/activity/AiActivityTemplates.md) | ResonantJs templates of the AI Activity panel body: a group per model queue (or the background runs) with a title row, then its tasks, or an Idle line when the queue has none. | pieces by name (see its page) |
| [FaviconTemplates](../ui/shell/favicons/FaviconTemplates.md) | The favicon of a bookmark or history row as a ResonantJs template piece: the cached icon, or a letter badge when there is none or it failed to load (no badge either while the letter is empty). | pieces by name (see its page) |
| [PasswordsTemplates](../ui/shell/settings/passwords/PasswordsTemplates.md) | The table rows of the Passwords & autofill lists as ResonantJs templates: the one vault row of saved logins, addresses and API keys (name with its tags, user or summary, masked secret, buttons from SettingsListTemplates), and the plainer rows of the never-saved sites and the assistant's audit. | `vaultRow`, `vaultTag`, `neverRow`, `auditRow` |
| [SettingsListTemplates](../ui/shell/settings/SettingsListTemplates.md) | The one row shape of the Settings lists (paired clients, users, API keys, the IP whitelist, peers, vault rows and so on), written once as ResonantJs templates from UiParts: a bordered record row with its meta words and its buttons, the buttons drawn the way the Settings modal's CSS draws them, and the quiet empty line under a list. | `settingsRecord`, `settingsMeta`, `settingsAction`, `settingsTableAction` |

### Chat

| Class | Holds | Templates it registers (kinds in brackets) |
|---|---|---|
| [ComposerTemplates](../core/llm-server/ui/js/chat/composer/ComposerTemplates.md) | The composer's ResonantJs templates: the chips above the reply box (editor context, the documentation pill, a staged file or image, a marked area, the suggested tab) drawn by kind, the thinking dial's positions, and the Tune button of a model row. | `chip` (context, docs, file, image, region, suggest), `effortSegment` |
| [GearTemplates](../core/llm-server/ui/js/chat/composer/GearTemplates.md) | The gear panel's ResonantJs templates: its section headings (plain, or with a muted "for this chat"), its checkbox rows, and the rows the panel itself is drawn from by kind (attach, the model pill, the launch-plan line and the slots the media models, a mode's own settings and the tool list fill). | `gearRow` (section, subsection, check, attach, model, plan, media, mode, tools) |
| [ModelPickerTemplates](../core/llm-server/ui/js/chat/composer/ModelPickerTemplates.md) | The model picker's ResonantJs templates, drawn by kind from the rows ModelPicker and LocalModelRows make: a group heading ("Local", "Anthropic"), a family and size heading, a local model's block (its one-line row, its context sizes when unfolded, its profiles), and a provider's model with its profiles. | `pickerRow` (group, head, local, remote), `localPart` (quant, name, estimated), `profileOption`, `contextChip` |
| [TaskTemplates](../core/llm-server/ui/js/chat/tasks/TaskTemplates.md) | The ResonantJs templates the scheduled-task and trigger views and their menus share: a .cm-sched-btn action, a .cm-menu item, a schedule fact, and a run row (a <details> with a summary line and a body of typed parts) that the runs, versions, deliveries and memory sections are all drawn from. | `taskButton`, `taskMenuItem`, `taskFact`, `runKind`, `runRow` |

### Setup and models

| Class | Holds | Templates it registers (kinds in brackets) |
|---|---|---|
| [GroundingTemplates](../core/llm-server/ui/js/grounding-setup/GroundingTemplates.md) | Markup and templates of the "Visual grounding" card: what the grounding model is for, the chosen model and server state, the recommended downloads, the action buttons and the desktop-control opt-in. | `groundingRec` (download, use, inUse, downloading), `groundingAction` (pick, start, stop, clear) |
| [ResonantTemplates](../core/llm-server/ui/js/resonant/ResonantTemplates.md) | The ResonantJs templates of the shared model row (mlRow): the LLM "Models Directory", its add-on models and the Image "Image Models" lists all draw their rows from these, so the row's structure cannot drift between them. | `mlRow`, `mlAction`, `mlPart` (code, bar, action), `mlHead` (frame), `mlTag` (quant, arch), `mlMeta` (path, pin, kv), `mlKv`, `mlCtxFit`, `mlCtxMode`, `mlCtxPill`, `mlFitSlot`, `mlQuant`, `mlBlock` (progress, buttons), `mlLine`, `mlShards`, `mlShardFile` |
| [PlacementTemplates](../core/llm-server/ui/js/setup-ui/advanced/PlacementTemplates.md) | The ResonantJs templates of the Advanced placement canvas and its test render panel: the drop lanes with their plan bars, singularity boxes and group order, the draggable chips and running marks, the segmented buttons, the combine picker's choices, the parts a line is made of, and the test render's step cards and result rows. | pieces by name (see its page) |
| [DefaultsTemplates](../core/llm-server/ui/js/setup-ui/defaults/DefaultsTemplates.md) | The ResonantJs templates of a settings row in the Chat defaults card and the Frameworks card's option folds: a labelled select, a segmented pill picker, a switch with its caption, the Tune button row, the quiet lines between rows, and the "?" help that stays folded under a row. | `setting` (select, segmented, toggle, tune, runsOn, note, caption, grid), `settingChoice`, `foldChip` |
| [DiagnosticsTemplates](../core/llm-server/ui/js/setup-ui/diagnostics/DiagnosticsTemplates.md) | The ResonantJs templates the Server Info cards share: one adapter block (.gpu-item: name, badge, key and value lines, usage bar) drawn by the GPU card for adapters and NPUs and by the CUDA card for NVIDIA devices. | pieces by name (see its page) |
| [FrameworksTemplates](../core/llm-server/ui/js/setup-ui/frameworks/FrameworksTemplates.md) | The ResonantJs markup of the Frameworks card (RuntimesCard's view): the format default pickers, one frame per installed framework (its heading with the active build, an Options fold and a Builds fold of runtime rows), the Catalogue of frameworks still to install, grouped per framework, and the note on where the builds come from. | `fwFrame`, `fwCatalogueGroup`, `fwRepoLink`, `fwNone` |
| [SetupTemplates](../core/llm-server/ui/js/setup-ui/SetupTemplates.md) | The ResonantJs templates the Setup surfaces share: the collapsible runtime row (status badges, the primary action or its quiet state, the details panel, the install progress strip). | `runtimeRow`, `runtimeBadge`, `runtimeAction` (state), `runtimeDetail` (desc, meta, actions), `runtimeMetaRow`, `runtimePart` (strong, path, link); `CARD_LOADING` (a card body's loading line, shown while `loading`) |
| [WizardTemplates](../core/llm-server/ui/js/wizard/WizardTemplates.md) | The step panes both onboarding wizards draw (the LLM tab's Guided setup and the shell's first-run wizard): questions with choice cards and speed previews, the planner wait, a recommendation or plan card, install progress, done and error, each a `pane:<kind>` template over a pane built by WizardPanes. | `wizardAction`, `wizardChoice`, `wizardGroup` (speed), `wizardSpeed`, `wizardExisting`, `wizardExistingRow`, `wizardLoadingStep`, `wizardMeta`, `wizardLine`, `wizardCallout`, `wizardImageChoice`, `wizardAdvanced`, `wizardStorage`, `wizardWritingHelp`, `wizardSearch`, `wizardSearchRow`, `wizardQuant`, `wizardSearchPick`, `wizardDoneLine` (warn), `pane` (loading, rec, progress, done, error) |

### Extensions

| Class | Holds | Templates it registers (kinds in brackets) |
|---|---|---|
| [LitePanelTemplates](../extensions/ai-chat/ui/lite-panel/LitePanelTemplates.md) | The ResonantJs templates of the AI Chat side panel, in the legacy CSS vocabulary (.ai-msg, .ai-run-group, .ai-msg-step, .ai-lite-card): the thread's rows by kind, the in-flight turn's step lines and cards, the artifact lines, the history items and the tool checklist entries. | `aiRow` (user, taskNotice, turn), `aiStep` (card, open, plain), `aiCardButton`, `aiArtifact` (open), `aiHistoryItem`, `aiHistoryEmpty`, `aiToolEntry` (group, tool) |
| [CodePanelTemplates](../extensions/code-mode/ui/CodePanelTemplates.md) | The Code mode build panel's view: its markup, its row template, and the worded state for either the extension's files (a validation dot each, the build status) or, while a dispatch_batch runs, one lane per parallel sub-task. | pieces by name (see its page) |
| [GameStripTemplates](../extensions/game-mode/ui/GameStripTemplates.md) | The Game mode strip's view: its markup (one head line, the file and unfinished-art rows when unfolded, the note line), its row templates, and the worded state a game snapshot gives them. | `gmRow`, `gmFolded`, `gmNowPath`, `gmNoteText` |
| [NetworkWatcherTemplates](../extensions/network-watcher/ui/NetworkWatcherTemplates.md) | The Network Watcher settings tab's view: its markup (the stats row, the add-a-watcher form, the watcher list and the two payload-format reference blocks) and the watcher card and empty-list templates. | pieces by name (see its page) |
| [NotificationLogTemplates](../extensions/notification-interceptor/ui/NotificationLogTemplates.md) | The Notifications settings tab's recent-notifications list: the card template for one captured notification with its forward status (Forwarded, Forward failed, Not forwarded), the empty text, and the rows the cards read. | pieces by name (see its page) |
| [MonitorHistoryTemplates](../extensions/page-change-detector/ui/MonitorHistoryTemplates.md) | A monitor's check history as ResonantJs pieces, shared by the panel's inline history and the settings page: the templates of a changed entry (with its diff lines) and of a run of unchanged checks, and the rows they are drawn from (runs of no-change checks collapsed, the recent-history summary, the monitor picker's options). | `pcdHistory` (run), `pcdDiffLine` |
| [FocusTemplates](../extensions/personal-hub/ui/focus/FocusTemplates.md) | The markup of the focus screen as ResonantJs templates, registered on the page's one view: the screens (off, not available, a card, a running session, the start offer) drawn from a list of one with res-use="fxScreen" res-use-by="kind", and the pieces inside them, and the heading of the digest under the start offer. | `fxScreen` (off, unavailable, session, card, picker), `assistantOff`, `fxSessionAction`, `fxPart` (label, title, lines, why, evidence, actions, corrections, Choice), `fxLine`, `fxEvidence`, `fxAction` (plain), `fxCorrection`, `fxChoice`, `fxMatch` (hint) |
| [PeopleTemplates](../extensions/personal-hub/ui/pages/PeopleTemplates.md) | The markup the People page's views share, as ResonantJs template pieces: a titled section, a context's colour swatch on a row, the two-line identity block (a handle and its quiet meta), a "Make it a tie" button, a group heading, and the error line a refused change puts under a line, drawn from a list of zero or one entries. | pieces by name (see its page) |
| [HubSettingsTemplates](../extensions/personal-hub/ui/settings/HubSettingsTemplates.md) | The shapes the Hub settings sections share, as ResonantJs template pieces: the host a section's view is mounted on, a section heading with its count, a button with its hooks, the button bar under a list or a form, and the source row (a calendar, a task tracker, a signed-in tab, a machine signal) with its status dot, badges, actions and the lines under its head. | `hubSourceRow` (plain, calendar), `hubRowLine` |
| [HubWidgetTemplates](../extensions/personal-hub/ui/widgets/HubWidgetTemplates.md) | The markup the Hub's Dashboard widgets share, as ResonantJs template pieces: a widget's head and error line, an inline icon, the settings and close buttons, the block under an item that shows what was read at its source (or a reply), drawn from a list of zero or one entries, and a context's chip. | pieces by name (see its page) |
| [WorkLogTemplates](../extensions/personal-hub/ui/worklog/WorkLogTemplates.md) | The markup the Work log's three readings share, as ResonantJs templates: one log line, the day headings and quiet lines between them, a group (a context or a task) with its heading, and the hand-offs block. | `wlItem` (entry, dayHead, day, empty, quiet, contextHead, groupHead, handoffs), `wlHandoff` (title), `wlGroup`, `contextTag` |
| [RoleplayTemplates](../extensions/roleplay-mode/ui/RoleplayTemplates.md) | The shapes several roleplay views draw: a character's face (their art, or the initial disc that opens the art studio) in a dialogue line and in the cast roster, and the small turn buttons (redraw an image, remove) of the reply controls, the user turn and the gallery. | pieces by name (see its page) |
| [TimedTasksTemplates](../extensions/timed-tasks/ui/TimedTasksTemplates.md) | The row templates of the Timed Tasks panel (panel.html binds them): a task row with its run history inside, one run of that history, and the empty list. | pieces by name (see its page) |

### IDE page

| Class | Holds | Templates it registers (kinds in brackets) |
|---|---|---|
| [TranscriptTemplates](../ide/webview/ui/TranscriptTemplates.md) | The row templates of the IDE page's transcript, one per block kind (user, note, error, artifact, summary, answer, reasoning, tool step, sub-agent step) plus the live status line. | `block` (user, note, error, artifact, summary, asst, reasoning, tool, toolFile, agent), `stepAction`, `diffLine`, `liveStatus` |

## Markup of one dialog or card

Some classes hold the static markup of a single dialog or card, kept apart from the view that fills it
because it is long. They are not shared; look at them when changing that surface.

| Class | Surface |
|---|---|
| `core/llm-server/ui/js/model-browser/ModelBrowserMarkup.js` | Every model browser window (Search models, Browse CivitAI): the shell, the row, the pane, the picker, the download bar. Shared: a change shows in all of them |
| `core/llm-server/ui/js/models/ModelSearchMarkup.js` | Search models: its words and its own filters |
| `core/llm-server/ui/js/models/LibraryScanMarkup.js` | The library scan |
| `core/llm-server/ui/js/setup-ui/models/DrafterModalMarkup.js` | The Drafter dialog |
| `core/llm-server/ui/js/image-setup/CivitaiModalMarkup.js`, `ImportModelMarkup.js`, `LoraModalMarkup.js`, `ImageDefaultsMarkup.js` | The image model dialogs and the image defaults card |
| `core/llm-server/ui/js/music-setup/MusicRuntimeMarkup.js` | The music runtime card |
| `extensions/activity-log/ui/ActivityLogMarkup.js`, `extensions/ai-chat/ui/AiChatMarkup.js` | The Activity log tab, the AI Chat settings tab |

A chat turn is put together the same way, from the markup each of its parts holds (`ThinkPane`,
`ToolChainView`, `AgentRunCards`, `EditBox`, `ArtifactChips`, `ReplyChoiceChips`, `ErrorCard`,
`RuntimeFixCard`, `TurnActions`), by `TurnRenderer.markup()`.

## Adding to the catalogue

- A `.luma-*` component that is not above: a function in `UiParts`, with a test and a row in the first table.
- A shape drawn from a list of entries in any view: a template in `UiTemplates`.
- A new kind of form field: a `field:<type>` template in `FieldTemplates`.
- A shape several views of one feature draw: that feature's templates class (make one, named
  `<Feature>Templates.js`, when the second view needs the shape), and a row in "By feature".
- A shape one view draws: it stays on that view's class and is not listed here.
