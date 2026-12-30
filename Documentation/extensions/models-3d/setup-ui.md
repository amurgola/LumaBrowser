# setup-ui.js, setup-ui.css (models-3d)

`extensions/models-3d/setup-ui.js`, `extensions/models-3d/setup-ui.css`

The Setup area's "3D Models" tab, in the nav's engines group. `setup-ui.js` is an ES module entry that calls
[EngineSetupTab](ui/setup/EngineSetupTab.md)`.register(window)`.

The pane is one ResonantJs view, split over `ui/setup/` (all listed in the manifest's `setupTab.assets`, since the
asset gate serves only declared files):

- [EngineSetupTab](ui/setup/EngineSetupTab.md): the view, its actions and polling.
- [EngineRows](ui/setup/EngineRows.md): the rows and the data they read.

`setup-ui.css` holds only the sections, the rows and their progress bar (`m3s-` classes) on the app's tokens; buttons,
chips and errors are the shared `.luma-*` components.
