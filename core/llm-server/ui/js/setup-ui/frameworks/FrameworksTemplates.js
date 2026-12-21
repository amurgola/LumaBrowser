import UiParts from '../../templates/UiParts.js';
import DefaultsTemplates from '../defaults/DefaultsTemplates.js';
import SaveNote from '../defaults/SaveNote.js';
import SetupTemplates from '../SetupTemplates.js';

export default class FrameworksTemplates {
  static _source(shownExpr, linksName) {
    return `<details class="source-callout" res-display="${shownExpr}">`
      + '<summary>Where these come from</summary>'
      + 'Auto-installed runtimes are the official prebuilt binaries fetched directly from each project\'s GitHub Releases: '
      + 'no third-party mirror, and nothing is uploaded from your machine.'
      + '<ul><li>The latest stable release is resolved via the GitHub API, then the release asset matching your platform '
      + '(<code res="platformKey"></code>) is downloaded straight from GitHub. CUDA builds also pull the official '
      + '<code>cudart</code> companion archive from the same release.</li>'
      + '<li>Each file\'s <strong>SHA-256</strong> is computed on download and recorded in <code>manifest.json</code> next to the binary.</li>'
      + '<li>Everything is extracted locally under <code res="runtimesRoot"></code>; <em>Remove</em> deletes that folder.</li></ul>'
      + `<div style="margin-top:6px;" res-display="${linksName}.length">Upstream: `
      + `<span res="${linksName}" res-use="fwRepoLink" res-container></span></div>`
      + '</details>';
  }

  static MARKUP = SetupTemplates.CARD_LOADING + '<div class="luma-error" res="error" res-display="error"></div>'
    + '<div res-display="!error && !loading">'
    + `<div class="defaults-save-note stopped" role="status" res-display="stopped">${SaveNote.STOPPED_TEXT}</div>`
    + '<div class="fw-formats" res="formatRows" res-use="setting" res-use-by="kind" res-container res-display="formatRows.length"></div>'
    + '<div res="frames" res-use="fwFrame" res-empty="fwNone" res-container></div>'
    + '<details class="setup-fold" data-fold-key="llm.runtimeCatalogue" res-display="catalogue.length" res-attr="{ open: catalogueOpen }">'
    + '<summary><span class="setup-fold-title">Catalogue</span><span class="setup-fold-meta"><span class="fold-chip" res="catalogueCount"></span></span></summary>'
    + '<div class="setup-fold-body"><div res="catalogue" res-use="fwCatalogueGroup" res-container></div>'
    + FrameworksTemplates._source('catalogue.length', 'repoLinks') + '</div></details>'
    + FrameworksTemplates._source('!catalogue.length', 'bareRepoLinks')
    + '</div>';

  static FRAME = '<section class="fw-frame" res-attr="{ \'data-framework\': id }">'
    + '<div class="fw-head"><span class="fw-name" res-prop="name"></span><span class="fw-loads" res-prop="loads" res-display="loads"></span>'
    + '<span class="fold-chip is-current" res-display="inUse">In use</span>'
    + '<span class="fw-build"><span class="fw-build-name" res-prop="buildName" res-display="buildName && !builds.length"></span>'
    + '<select class="fw-build-select" res-prop="activeBuildId" res-options="builds" res-onchange="res.activeBuild" res-display="builds.length" '
    + 'res-attr="{ id: \'fw-\' + id + \'-build\', \'data-fw-active-build\': id, \'aria-label\': name + \' build\' }"></select></span></div>'
    + '<details class="setup-fold fw-fold" res-display="optionRows.length" res-attr="{ \'data-fold-key\': optionsKey, open: optionsOpen }" res-ontoggle="res.optionsToggled">'
    + '<summary><span class="setup-fold-title">Options</span><span class="setup-fold-meta" res-prop="optionChips" res-use="foldChip"></span></summary>'
    + '<div class="setup-fold-body" res-prop="optionRows" res-use="setting" res-use-by="kind"></div></details>'
    + '<details class="setup-fold fw-fold" res-attr="{ \'data-fold-key\': buildsKey, open: buildsOpen }" res-ontoggle="res.buildsToggled">'
    + '<summary><span class="setup-fold-title">Builds</span><span class="setup-fold-meta"><span class="fold-chip" data-fw-builds-meta res-prop="buildsMeta"></span></span></summary>'
    + '<div class="setup-fold-body" res-prop="runtimeRows" res-use="runtimeRow"></div></details>'
    + '</section>';

  static CATALOGUE_GROUP = '<div class="fw-catalogue-group" res-attr="{ \'data-catalogue-framework\': id }">'
    + '<div class="fw-head"><span class="fw-name" res-prop="name"></span><span class="fw-loads" res-prop="loads" res-display="loads"></span></div>'
    + '<div class="fw-catalogue-rows" res-prop="runtimeRows" res-use="runtimeRow"></div></div>';

  static REPO_LINK = '<span><span res-display="!first"> · </span><button class="src-link" res-prop="text" res-onclick="res.openLink"></button></span>';

  static TEMPLATES = {
    ...DefaultsTemplates.TEMPLATES,
    ...SetupTemplates.TEMPLATES,
    fwFrame: FrameworksTemplates.FRAME,
    fwCatalogueGroup: FrameworksTemplates.CATALOGUE_GROUP,
    fwRepoLink: FrameworksTemplates.REPO_LINK,
    fwNone: UiParts.empty('No framework installed yet. Pick one from the catalogue below.'),
  };
}
