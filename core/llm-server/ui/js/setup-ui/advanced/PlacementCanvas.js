import ChatIcons from '../../chat/ChatIcons.js';
import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';
import PlacementTemplates from './PlacementTemplates.js';

export default class PlacementCanvas {
  static GRID_NOTE = 'Bars show planned VRAM from the last test render. A red bar means the placement overflows the card. '
    + 'Group order is fill order: the first card fills before the next takes any layers. '
    + 'A GPU that is missing or offline at launch is skipped as if it were not in the layout.';

  static CONTEXT_HINT = 'Makes the LLM size context-agnostic (useful in singularities). Drop the context chip on System RAM to keep the KV '
    + 'cache off the GPU (--no-kv-offload), or on the LLM’s card to keep it in VRAM.';

  static COMBINE_HINT = 'A group fills its first card, then overflows to the next (LLM tensor-split / image next-free-card). '
    + 'Remote GPUs may join for the LLM; they fill after the local cards.';

  static PICKER = '<div class="adv-row adv-preview-rigs" res-display="rigs.length"><span class="adv-lane-meta">Preview the automatic plan on</span>'
    + '<div class="luma-segmented" role="group" aria-label="Preview the automatic plan on" res="rigs" res-use="advSegment" res-container></div></div>';

  static CONTEXT_ROW = '<div class="adv-row adv-ctxrow" res-display="!previewing">'
    + '<label class="luma-check"><input type="checkbox" id="advCtxSplit" res="contextSplit" res-onchange="res.contextChanged"> Split LLM context into its own item</label>'
    + `<span class="adv-lane-meta">${PlacementCanvas.CONTEXT_HINT}</span></div>`;

  static SPLIT_EDITOR = '<section class="card adv-spliteditor" res-display="splitOpen && !previewing">'
    + '<div class="card-head"><h3 class="card-title" res="splitTitle"></h3></div>'
    + '<div class="adv-lane-meta adv-text" res="splitHint"></div>'
    + '<div class="adv-splitbar" id="splitBar"><div class="seg p" res="splitPrimaryText" res-attr="{ style: \'width:\' + splitPrimaryWidth }"></div>'
    + '<div class="seg o" res="splitOverflowText" res-attr="{ style: \'width:\' + splitOverflowWidth }"></div></div>'
    + '<input type="range" class="adv-splitrange" id="splitRange" min="0" res-attr="{ max: splitMax }" res="splitValue" res-oninput="res.splitMoved">'
    + '<div class="adv-actions"><span class="adv-lane-meta">Overflow of <span id="splitOverGB" res="splitOverGb"></span> GB goes to</span>'
    + '<div class="luma-segmented" id="splitTargets" role="group" aria-label="Overflow target" res="splitTargets" res-use="advSegment" res-container></div></div>'
    + '<div class="adv-actions">'
    + UiParts.button({ label: 'Apply split', on: 'applySplit', tone: 'primary' }).replace('<button ', '<button id="splitApply" ')
    + UiParts.button({ label: 'Cancel', on: 'closeSplit' }).replace('<button ', '<button id="splitCancel" ')
    + '</div></section>';

  static TRAY = '<div class="adv-tray" res-style="trayDropping ? \'drop\' : \'\'" '
    + 'res-ondragover="res.trayDragOver" res-ondragleave="res.trayDragLeave" res-ondrop="res.trayDrop">'
    + '<div class="adv-tray-label">Automatic: the coordinator places these</div>'
    + '<span class="adv-tray-chips" res="trayChips" res-use="advChip" res-use-by="kind" res-container></span></div>';

  static COMBINE = '<div class="adv-row adv-combine" res-display="!previewing && !combineOpen">'
    + UiParts.button({ label: 'Combine GPUs into an ordered group', on: 'openCombine', small: true, iconHtml: ChatIcons.plus,
      attrs: 'disabled: combineDisabled, title: combineTitle' })
    + `<span class="adv-lane-meta">${PlacementCanvas.COMBINE_HINT}</span></div>`
    + '<div class="adv-row adv-combine" res-display="!previewing && combineOpen">'
    + '<span class="adv-lane-meta">Pick 2+ GPUs (order = fill order; local cards fill before remote):</span>'
    + '<span class="adv-combine-choices" res="combineChoices" res-use="advCombineChoice" res-container></span>'
    + UiParts.button({ label: 'Create group', on: 'createGroup', small: true })
    + UiParts.button({ label: 'Cancel', on: 'closeCombine', tone: 'ghost', small: true })
    + '</div>';

  static CONTROLS = '<div class="adv-row adv-controls" res-display="!previewing">'
    + UiParts.button({ label: 'Save layout', on: 'save', tone: 'primary' }).replace('<button ', '<button id="advSave" ')
    + UiParts.button({ label: 'Start all', on: 'startAll', attrs: "disabled: !canApply, title: canApply ? null : 'Run a test render first'" })
      .replace('<button ', '<button id="advStart" ')
    + UiParts.button({ label: 'Stop all', on: 'stopAll' }).replace('<button ', '<button id="advStop" ')
    + '<label class="luma-check"><input type="checkbox" id="advAutoStart" res="autoStart"> Auto-start on launch</label>'
    + '<label class="luma-check">Auto-stop after <input type="number" class="luma-field-input" id="advAutoStop" min="0" res="autoStopMinutes"> min idle (0 = never)</label>'
    + '<span class="adv-status" id="advStatus" res="statusText"></span></div>';

  static MARKUP = '<div class="luma-muted" res-display="!ready && !errorText">Loading…</div>'
    + '<div class="error" res="errorText" res-display="errorText"></div>'
    + '<div class="adv-canvas" res-display="ready && !errorText" res-style="previewing ? \'adv-previewing\' : \'\'">'
    + PlacementCanvas.PICKER
    + '<div class="adv-notices" res="notices" res-use="notice" res-container></div>'
    + PlacementCanvas.CONTEXT_ROW
    + PlacementCanvas.SPLIT_EDITOR
    + PlacementCanvas.TRAY
    + PlacementCanvas.COMBINE
    + `<div class="adv-grid-note" res-display="!previewing">${PlacementCanvas.GRID_NOTE}</div>`
    + '<div class="adv-lanes" res="lanes" res-use="advLane" res-container></div>'
    + PlacementCanvas.CONTROLS
    + '<div class="grid adv-tools" res-display="!previewing">'
    + '<section class="card adv-test" data-adv-panel="test" res-scope></section>'
    + '<section class="card adv-test" data-adv-panel="prompt" res-scope></section></div>'
    + '</div>';

  static STATE = {
    ready: false, errorText: '', previewing: false, rigs: [], notices: [], contextSplit: false,
    splitOpen: false, splitTitle: '', splitHint: '', splitMax: 0, splitValue: 0, splitTargets: [],
    splitPrimaryWidth: '0%', splitPrimaryText: '', splitOverflowWidth: '0%', splitOverflowText: '', splitOverGb: '',
    trayDropping: false, trayChips: [], combineOpen: false, combineDisabled: true, combineTitle: '', combineChoices: [],
    lanes: [], canApply: false, autoStart: false, autoStopMinutes: 0, statusText: '',
  };

  constructor(handlers) {
    this._view = new ResonantView({
      markup: PlacementCanvas.MARKUP,
      templates: PlacementTemplates.canvas(),
      state: { ...PlacementCanvas.STATE },
      handlers,
    });
  }

  get isMounted() {
    return this._view.isMounted;
  }

  mount(host) {
    this._view.mount(host);
    return {
      test: host.querySelector('[data-adv-panel="test"]'),
      prompt: host.querySelector('[data-adv-panel="prompt"]'),
    };
  }

  draw(values) {
    this._view.set(values);
  }

  get state() {
    return this._view.state;
  }

  settled() {
    return this._view.settled();
  }
}
