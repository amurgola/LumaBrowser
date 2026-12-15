import PlacementItems from './PlacementItems.js';
import PlacementText from './PlacementText.js';
import RemoteRefs from './RemoteRefs.js';

export default class PlacementChips {
  constructor(view) {
    this._view = view;
  }

  distribute(lanes, tray) {
    const model = this._view.model;
    for (const it of PlacementItems.ITEMS) {
      if (!model.itemAvailable(it.key)) continue;
      (this._containerForItem(lanes, it.key) || tray).push(this.chip(it));
    }
    const ctx = model.context();
    if (ctx && ctx.enabled) (this._containerForContext(lanes, ctx) || tray).push(this.contextChip());
  }

  chip(it) {
    const srv = (this._view.model.snapshot.servers && this._view.model.snapshot.servers[it.key]) || {};
    const bytes = this._view.fit.itemBytes(it.key);
    const canSplit = it.key === 'llm' && this._splittable(bytes);
    return {
      key: it.key,
      kind: 'model',
      slot: it.key,
      cls: it.cls,
      label: it.label,
      ...PlacementChips.state(srv),
      modelId: srv.modelId || 'unset',
      size: bytes != null ? PlacementText.gb(bytes) : '',
      canSplit,
      cutLabel: canSplit ? this._cutLabel() : '',
    };
  }

  static state(srv) {
    if (srv.offloadToCpu) return { stateText: 'loaded, partly in RAM', offload: true };
    if (srv.state === 'ready') return { stateText: 'loaded', offload: false };
    return { stateText: '', offload: false };
  }

  contextChip() {
    const ctx = this._view.model.context();
    return { key: PlacementItems.CONTEXT_KEY, kind: 'ctx', slot: PlacementItems.CONTEXT_KEY, where: ctx.location === 'ram' ? 'in RAM' : 'in VRAM' };
  }

  static container(lanes, target) {
    if (target.kind === 'singularity') {
      for (const lane of lanes) {
        const box = lane.singularities.find((s) => s.id === target.id);
        if (box) return box.chips;
      }
      return null;
    }
    const lane = lanes.find((l) => l.id === target.id);
    return lane ? lane.chips : null;
  }

  _splittable(bytes) {
    const model = this._view.model;
    if (bytes == null || model.singularityFor('llm')) return false;
    const r = model.resource(model.effectiveResourceId('llm'));
    return !!(r && r.kind !== 'ram' && r.devices && r.devices.length && !RemoteRefs.resourceHasRemote(r));
  }

  _cutLabel() {
    const entry = this._view.model.layout.items.llm;
    return entry && (entry.split || entry.vramCapBytes) ? 'Edit split' : 'Split';
  }

  _containerForItem(lanes, key) {
    const model = this._view.model;
    const sing = model.singularityFor(key);
    if (sing) return PlacementChips.container(lanes, { kind: 'singularity', id: sing.id });
    const entry = model.layout.items[key];
    return entry && entry.resource ? PlacementChips.container(lanes, { kind: 'resource', id: entry.resource }) : null;
  }

  _containerForContext(lanes, ctx) {
    if (ctx.location === 'ram') return PlacementChips.container(lanes, { kind: 'resource', id: 'ram' });
    const model = this._view.model;
    const sing = model.singularityFor('llm');
    if (sing) return PlacementChips.container(lanes, { kind: 'singularity', id: sing.id });
    const llmRes = model.layout.items.llm && model.layout.items.llm.resource;
    return llmRes ? PlacementChips.container(lanes, { kind: 'resource', id: llmRes }) : null;
  }
}
