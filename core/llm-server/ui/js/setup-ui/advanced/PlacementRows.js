import UiTemplates from '../../templates/UiTemplates.js';
import PlacementText from './PlacementText.js';

export default class PlacementRows {
  static GATE_OK = 'Measured footprints on file. This layout can be allocated.';
  static GATE_TITLE = 'Run a test render before allocating';
  static GATE_TEXT = 'Placed models need a measured VRAM and RAM footprint first. Test render is below the lanes.';

  constructor(view) {
    this._view = view;
  }

  gate() {
    const open = this._view.model.canApply;
    const notice = open
      ? { kind: 'ok', text: PlacementRows.GATE_OK }
      : { kind: 'warn', title: PlacementRows.GATE_TITLE, text: PlacementRows.GATE_TEXT };
    return UiTemplates.notice(notice, { key: open ? 'gate-open' : 'gate-closed', cls: 'adv-gate', dismissible: false });
  }

  contextSplit() {
    const ctx = this._view.model.context();
    return !!(ctx && ctx.enabled);
  }

  combine() {
    const model = this._view.model;
    const grouped = model.groupedDevices();
    const free = (model.snapshot.devices || []).filter((d) => !grouped.has(d.index));
    const freeRemote = (model.snapshot.remoteDevices || []).filter((d) => !grouped.has(d.ref));
    const freeCount = free.length + freeRemote.length;
    return {
      combineOpen: !!model.combineOpen,
      combineDisabled: freeCount < 2,
      combineTitle: freeCount < 2 ? 'Need 2 or more ungrouped GPUs' : 'Create an overflow group',
      combineChoices: model.combineOpen ? PlacementRows._choices(free, freeRemote) : [],
    };
  }

  static picked(choices) {
    const local = choices.filter((c) => c.picked && c.device != null).map((c) => c.device);
    const remote = choices.filter((c) => c.picked && c.ref != null).map((c) => c.ref);
    return [...local, ...remote];
  }

  static _choices(free, freeRemote) {
    const local = free.map((d) => ({
      key: 'g' + d.index, device: d.index, ref: null, picked: false,
      text: 'GPU ' + d.index + ' · ' + PlacementText.shortName(d.name), tags: [],
    }));
    const remote = freeRemote.map((d) => ({
      key: d.ref, device: null, ref: d.ref, picked: false,
      text: (d.peerName || 'Peer') + ' GPU ' + d.index + ' · ' + PlacementText.shortName(d.name || ''),
      tags: PlacementText.keyed([PlacementText.remoteTag(d)]),
    }));
    return [...local, ...remote];
  }
}
