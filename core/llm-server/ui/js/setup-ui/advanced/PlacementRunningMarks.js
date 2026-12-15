import PlacementChips from './PlacementChips.js';
import PlacementItems from './PlacementItems.js';

export default class PlacementRunningMarks {
  static LOADING_STATES = ['starting', 'loading'];

  constructor(view) {
    this._view = view;
  }

  distribute(lanes) {
    for (const item of PlacementItems.ITEMS) {
      for (const laneId of this._lanesToMark(item.key)) {
        const chips = PlacementChips.container(lanes, { kind: 'resource', id: laneId });
        if (chips) chips.push(this.mark(item));
      }
    }
  }

  mark(item) {
    const slot = this._slot(item.key);
    const loading = PlacementRunningMarks.LOADING_STATES.includes(slot.state);
    return {
      key: 'running-' + item.key,
      kind: 'running',
      slot: item.key,
      cls: item.cls,
      label: item.label,
      where: (loading ? 'loading here' : 'running here') + (slot.offloadToCpu ? ', partly in RAM' : ''),
    };
  }

  _lanesToMark(itemKey) {
    const slot = this._slot(itemKey);
    const live = slot.state === 'ready' || PlacementRunningMarks.LOADING_STATES.includes(slot.state);
    if (!live || !Array.isArray(slot.devices)) return [];
    const chipLane = this._view.model.effectiveResourceId(itemKey);
    const lanes = slot.devices.map((card) => this._laneOfCard(card));
    return [...new Set(lanes)].filter((laneId) => laneId !== chipLane);
  }

  _laneOfCard(card) {
    const group = (this._view.model.layout.resources || []).find((r) => r.kind === 'gpu-group' && r.devices.includes(card));
    return group ? group.id : 'g' + card;
  }

  _slot(itemKey) {
    return (this._view.model.snapshot.servers && this._view.model.snapshot.servers[itemKey]) || {};
  }
}
