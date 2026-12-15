import PlacementText from './PlacementText.js';
import RemoteRefs from './RemoteRefs.js';

export default class PlacementLanes {
  constructor(view) {
    this._view = view;
  }

  build() {
    const model = this._view.model;
    const grouped = model.groupedDevices();
    const lanes = [];
    for (const r of model.layout.resources) if (r.kind === 'gpu-group') lanes.push(this.groupLane(r));
    for (const dev of (model.snapshot.devices || [])) if (!grouped.has(dev.index)) lanes.push(this.gpuLane(dev));
    for (const rd of (model.snapshot.remoteDevices || [])) if (!grouped.has(rd.ref)) lanes.push(this.remoteLane(rd));
    for (const rd of this._unpairedRemotes(grouped)) lanes.push(this.remoteLane(rd));
    lanes.push(this.ramLane());
    return lanes;
  }

  gpuLane(d) {
    const resId = 'g' + d.index;
    return this._lane(resId, 'gpu', {
      name: 'GPU ' + d.index,
      meta: [PlacementText.part(PlacementText.shortName(d.name))],
      freeText: PlacementText.gb(d.freeBytes) + ' free / ' + PlacementText.gb(d.totalBytes),
      freeClass: 'adv-lane-free',
      ...this.planBar(resId, this._view.model.resource(resId)),
      canAddSingularity: true,
      singularities: this._singularities(resId),
    });
  }

  remoteLane(rd) {
    return this._lane(rd.ref, 'gpu remote', {
      name: (rd.peerName || 'Peer') + ' GPU ' + rd.index,
      meta: [PlacementText.part(PlacementText.shortName(rd.name || '') + ' '), PlacementText.remoteTag(rd)],
      freeText: (rd.totalBytes ? PlacementText.gb(rd.freeBytes) + ' free / ' + PlacementText.gb(rd.totalBytes) : 'not reachable')
        + ' · LLM only'
        + (rd.online === false ? ' · skipped at launch' : ''),
      freeClass: 'adv-lane-free',
      ...this.planBar(rd.ref, this._view.model.resource(rd.ref)),
    });
  }

  groupLane(r) {
    const hasRemote = RemoteRefs.resourceHasRemote(r);
    return this._lane(r.id, 'gpu group' + (hasRemote ? ' remote' : ''), {
      name: 'GPU group',
      meta: hasRemote ? [PlacementText.tag('includes remote'), PlacementText.part(' LLM only')] : [],
      canUngroup: true,
      order: r.devices.map((idx, i) => ({ key: 'o' + i, parts: PlacementText.keyed(this._orderParts(r.id, idx, i)) })),
      ...this.planBar(r.id, r),
      canAddSingularity: !hasRemote,
      singularities: this._singularities(r.id),
    });
  }

  ramLane() {
    const plan = this._view.fit.lanePlanned('ram');
    return this._lane('ram', 'ram', {
      name: 'System RAM',
      meta: [PlacementText.part('CPU offload')],
      freeText: 'Weights/context stream from RAM: slower, no VRAM' + (plan.bytes ? ' · planned ' + PlacementText.gb(plan.bytes) : ''),
    });
  }

  planBar(resId, resource) {
    const cap = this._view.fit.capacity(resource);
    const plan = this._view.fit.lanePlanned(resId);
    const pct = (cap && plan.bytes != null) ? (plan.bytes / cap) * 100 : 0;
    return {
      hasPlan: true,
      planOver: pct > 100,
      planWidth: Math.min(100, Math.max(0, pct)).toFixed(1) + '%',
      planText: (plan.bytes ? PlacementText.gb(plan.bytes) : '0 GB') + (cap ? ' / ' + PlacementText.gb(cap) : '')
        + (plan.anyMissing ? ' · needs test' : ''),
    };
  }

  _unpairedRemotes(grouped) {
    const model = this._view.model;
    const known = new Set((model.snapshot.remoteDevices || []).map((d) => d.ref));
    const out = [];
    for (const r of model.layout.resources) {
      if (r.kind !== 'gpu' || r.devices.length !== 1 || !RemoteRefs.isRemote(r.devices[0])) continue;
      const ref = r.devices[0];
      if (known.has(ref) || grouped.has(ref)) continue;
      out.push({ ref, peerName: 'Unpaired peer', index: RemoteRefs.indexOf(ref), name: null, totalBytes: null, freeBytes: null, online: false });
    }
    return out;
  }

  _lane(id, kindClass, own) {
    return {
      key: id,
      id,
      kindClass,
      name: '',
      meta: [],
      canUngroup: false,
      order: [],
      freeText: '',
      freeClass: '',
      hasPlan: false,
      planOver: false,
      planWidth: '0%',
      planText: '',
      canAddSingularity: false,
      chips: [],
      singularities: [],
      dropping: false,
      target: { kind: 'resource', id },
      ...own,
      meta: PlacementText.keyed(own.meta || []),
    };
  }

  _orderParts(resId, idx, i) {
    return [
      ...this._orderLabel(idx, i + 1),
      { kind: 'earlier', text: '', resId, from: i, to: i - 1 },
      { kind: 'later', text: '', resId, from: i, to: i + 1 },
    ];
  }

  _orderLabel(idx, position) {
    if (RemoteRefs.isRemote(idx)) {
      const rd = RemoteRefs.find(this._view.model.snapshot, idx);
      return rd
        ? [PlacementText.part(position + '. ' + (rd.peerName || 'Peer') + ' GPU ' + rd.index + ' '), PlacementText.remoteTag(rd)]
        : [PlacementText.part(position + '. Remote GPU '), PlacementText.tag('unpaired', true)];
    }
    const dev = this._view.model.device(idx);
    const label = [PlacementText.part(position + '. GPU ' + idx + ' '), PlacementText.part(PlacementText.shortName(dev ? dev.name : ''), 'meta')];
    return dev ? label : label.concat(PlacementText.tag('missing', true));
  }

  _singularities(resId) {
    return this._view.model.layout.singularities.filter((s) => s.resource === resId).map((s) => this._singularity(s));
  }

  _singularity(s) {
    const mm = this._view.fit.singularityMax(s);
    return {
      key: s.id,
      id: s.id,
      headText: 'One at a time · max ' + (mm.bytes != null ? PlacementText.gb(mm.bytes) : 'n/a') + (mm.anyMissing ? ' · needs test' : ''),
      dropping: false,
      chips: [],
      target: { kind: 'singularity', id: s.id },
    };
  }
}
