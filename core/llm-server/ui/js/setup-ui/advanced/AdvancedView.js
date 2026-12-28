import AdvancedSubtabs from './AdvancedSubtabs.js';
import BackgroundChatRetention from './BackgroundChatRetention.js';
import ChatDataWipe from './ChatDataWipe.js';
import DropTargets from './DropTargets.js';
import LlmSplit from './LlmSplit.js';
import PlacementCanvas from './PlacementCanvas.js';
import PlacementChips from './PlacementChips.js';
import PlacementControls from './PlacementControls.js';
import PlacementFit from './PlacementFit.js';
import PlacementLanes from './PlacementLanes.js';
import PlacementLayoutModel from './PlacementLayoutModel.js';
import PlacementPreviewMode from './PlacementPreviewMode.js';
import PlacementRows from './PlacementRows.js';
import PlacementRunningMarks from './PlacementRunningMarks.js';
import PlacementStaleNotice from './PlacementStaleNotice.js';
import PromptPreviewPanel from './PromptPreviewPanel.js';
import SplitEditorPanel from './SplitEditorPanel.js';
import TestRenderPanel from './TestRenderPanel.js';

export default class AdvancedView {
  constructor({ api, doc = document, reload } = {}) {
    this._api = api;
    this._doc = doc;
    this.model = new PlacementLayoutModel();
    this.fit = new PlacementFit(this.model);
    this._subtabs = new AdvancedSubtabs(doc, { onAutoArrange: () => this._controls.autoArrange() });
    this._wipe = new ChatDataWipe({ api, doc, reload });
    this._retention = new BackgroundChatRetention({ api, doc });
    this._rows = new PlacementRows(this);
    this._lanes = new PlacementLanes(this);
    this._chips = new PlacementChips(this);
    this._marks = new PlacementRunningMarks(this);
    this.stale = new PlacementStaleNotice(this);
    this._splitPanel = new SplitEditorPanel(this);
    this._controls = new PlacementControls(this);
    this._test = new TestRenderPanel(this);
    this._prompt = new PromptPreviewPanel(() => this._api && this._api.chat);
    this._preview = new PlacementPreviewMode(this);
    this._canvas = new PlacementCanvas(this._handlers());
    this._tray = this._trayTarget();
  }

  init() {
    this._subtabs.wire(() => { this._wipe.wire(); this._retention.wire(); });
  }

  async open() {
    this.init();
    this._subtabs.apply(this._subtabs.current);
    if (!this._mountCanvas()) return;
    const api = this.placementApi();
    if (!api) { this._showError('Placement API unavailable.'); return; }
    this._preview.leave();
    try {
      const [cfg, snap] = await Promise.all([api.getConfig(), api.getVramSnapshot(), this._preview.load()]);
      this.model.applyConfig(cfg && cfg.config);
      this.model.setSnapshot(snap && snap.snapshot);
      this.render();
    } catch (e) {
      this._showError('Failed to load: ' + (e && e.message));
    }
  }

  render() {
    if (!this._canvas.isMounted) return;
    this.model.ensureGpuResources();
    this._subtabs.lockAutoArrange(this._preview.active);
    const lanes = this._lanes.build();
    const trayChips = [];
    this._chips.distribute(lanes, trayChips);
    if (this._preview.active) {
      this._canvas.draw({ ready: true, errorText: '', previewing: true, rigs: this._preview.rigs(), notices: [this._preview.banner()], lanes, trayChips });
      return;
    }
    this._marks.distribute(lanes);
    this._canvas.draw({
      ready: true,
      errorText: '',
      previewing: false,
      rigs: this._preview.rigs(),
      notices: [this._rows.gate(), this.stale.notice()].filter(Boolean),
      contextSplit: this._rows.contextSplit(),
      ...this._splitPanel.data(),
      ...this._rows.combine(),
      ...this._controls.data(),
      lanes,
      trayChips,
      statusText: '',
    });
  }

  status(text) {
    if (this._canvas.isMounted) this._canvas.draw({ statusText: text || '' });
  }

  controlValues() {
    const state = this._canvas.state;
    return { autoStart: state.autoStart, autoStopMinutes: state.autoStopMinutes };
  }

  placementApi() {
    return (this._api && this._api.placement) || null;
  }

  artifactApi() {
    return (this._api && this._api.artifact) || null;
  }

  settled() {
    return Promise.all([this._canvas.settled(), this._test.settled(), this._prompt.settled(), this._subtabs.settled(), this._retention.settled()]);
  }

  drop(itemKey, target) {
    const refusal = this.model.place(itemKey, target);
    this.render();
    if (refusal) this.status(refusal);
  }

  setContextSplit(enabled) {
    this.model.setContextSplit(enabled);
    this.render();
  }

  createGroup(devices) {
    if (devices.length >= 2) this.model.ensureGroup(devices);
    this.render();
  }

  ungroup(resId) {
    this.model.ungroup(resId);
    this.render();
  }

  reorder(resId, from, to) {
    if (this.model.reorderGroup(resId, from, to)) this.render();
  }

  addSingularity(resId) {
    this.model.addSingularity(resId);
    this.render();
  }

  removeSingularity(id) {
    this.model.removeSingularity(id);
    this.render();
  }

  openSplitEditor() {
    const editor = LlmSplit.open(this.model, this.fit);
    if (!editor) return;
    this.model.splitEditor = editor;
    this.render();
  }

  closeSplitEditor() {
    this.model.splitEditor = null;
    this.render();
  }

  applySplit() {
    const editor = this.model.splitEditor;
    if (!editor) return;
    const problem = LlmSplit.apply(this.model, editor);
    if (problem) { this.status(problem); return; }
    this.model.splitEditor = null;
    this.render();
    this.status(LlmSplit.APPLIED);
  }

  async refreshSnapshot() {
    const api = this.placementApi();
    if (!api) return;
    try {
      const r = await api.getVramSnapshot();
      if (r && r.success) {
        this.model.setSnapshot(r.snapshot);
        this.render();
      }
    } catch (_) {}
  }

  _mountCanvas() {
    if (this._canvas.isMounted) return true;
    const body = this._doc.getElementById('advBody');
    if (!body) return false;
    const panels = this._canvas.mount(body);
    this._test.mount(panels.test);
    this._prompt.mount(panels.prompt);
    return true;
  }

  _showError(text) {
    this._canvas.draw({ errorText: text });
  }

  _trayTarget() {
    const canvas = this._canvas;
    return {
      target: { kind: 'auto' },
      get dropping() { return canvas.state.trayDropping; },
      set dropping(value) { canvas.draw({ trayDropping: value }); },
    };
  }

  _handlers() {
    const onDrop = (itemKey, target) => this.drop(itemKey, target);
    return {
      dragOver: (entry, event) => DropTargets.over(entry, event),
      dragLeave: (entry) => DropTargets.leave(entry),
      dropOn: (entry, event) => DropTargets.drop(entry, event, onDrop),
      trayDragOver: (_, event) => DropTargets.over(this._tray, event),
      trayDragLeave: () => DropTargets.leave(this._tray),
      trayDrop: (_, event) => DropTargets.drop(this._tray, event, onDrop),
      chipDrag: (chip, event) => DropTargets.start(event, chip.slot),
      holdChip: (_, event) => event.stopPropagation(),
      stopDrag: (_, event) => { event.preventDefault(); event.stopPropagation(); },
      openSplit: (_, event) => { event.stopPropagation(); event.preventDefault(); this.openSplitEditor(); },
      ungroup: (lane) => this.ungroup(lane.id),
      addSingularity: (lane) => this.addSingularity(lane.id),
      removeSingularity: (box) => this.removeSingularity(box.id),
      reorder: (part) => this.reorder(part.resId, part.from, part.to),
      segment: (entry) => this._segment(entry),
      contextChanged: () => this.setContextSplit(this._canvas.state.contextSplit),
      openCombine: () => { this.model.combineOpen = true; this.render(); },
      closeCombine: () => { this.model.combineOpen = false; this.render(); },
      createGroup: () => this._createGroup(),
      splitMoved: () => this._splitMoved(),
      applySplit: () => this.applySplit(),
      closeSplit: () => this.closeSplitEditor(),
      noticeAction: (notice) => this.stale.reload(notice),
      save: () => this._controls.save(),
      startAll: () => this._controls.lifecycle('start'),
      stopAll: () => this._controls.lifecycle('stop'),
    };
  }

  _segment(entry) {
    if (entry.rig != null) { this._preview.show(entry.rig); return; }
    if (!this.model.splitEditor) return;
    this.model.splitEditor.target = entry.target;
    this.render();
  }

  _createGroup() {
    const devices = PlacementRows.picked(this._canvas.state.combineChoices);
    this.model.combineOpen = false;
    this.createGroup(devices);
  }

  _splitMoved() {
    const editor = this.model.splitEditor;
    if (editor) this._canvas.draw(SplitEditorPanel.move(editor, this._canvas.state.splitValue));
  }
}
