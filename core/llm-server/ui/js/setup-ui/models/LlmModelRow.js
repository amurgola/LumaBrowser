import ByteFormatter from '../../format/ByteFormatter.js';
import CtxFitMatrix from './CtxFitMatrix.js';
import ModelDelete from './ModelDelete.js';
import ModelFrameHead from './ModelFrameHead.js';
import ModelFrames from './ModelFrames.js';
import ModelFrameworkPin from './ModelFrameworkPin.js';
import ModelOwnSettings from './ModelOwnSettings.js';
import ModelRowParts from '../../models/ModelRowParts.js';
import ModelTree from '../../models/ModelTree.js';
import ModelTreeOptions from '../../models/ModelTreeOptions.js';
import TunedVersions from './TunedVersions.js';

export default class LlmModelRow {
  static ROLE_LABELS = Object.freeze({
    draft: 'draft', embedding: 'embedding', reranker: 'reranker', mmproj: 'projector', mtp: 'MTP head',
  });

  static COMPANION_LABELS = Object.freeze({ mmproj: 'projector', drafter: 'drafter', mtp: 'MTP head' });

  static NO_TEMPLATE_ROLES = new Set(['embedding', 'reranker', 'mmproj', 'mtp']);

  static ACTS = Object.freeze({ tune: 'tune', drafter: 'drafter', hubPage: 'hf-page', drafterDownload: 'drafter-download' });

  constructor({ ctxFit, ownSettings = null }) {
    this._ctxFit = ctxFit;
    this._ownSettings = ownSettings;
  }

  static weightsPath(m) {
    return m.weights && m.weights[0] ? m.weights[0].path : null;
  }

  static nameKey(m) {
    return m.nameKey || m.name || '';
  }

  views(models, frameworks = null) {
    return this.frames(models, frameworks).flatMap(({ frame, rows }) => LlmModelRow._headed(rows, ModelFrameHead.head(frame, frameworks)));
  }

  frames(models, frameworks = null) {
    return ModelFrames.split(models, frameworks).map((frame) => ({ frame, rows: this._frameRows(frame, frameworks) }));
  }

  view(m, pos = null, frameworks = null) {
    const dispName = m.displayName || m.name;
    const nameKey = LlmModelRow.nameKey(m);
    return ModelRowParts.row({
      key: nameKey,
      heads: ModelTreeOptions.heads(pos),
      name: pos ? ModelTree.rowName(m) : dispName,
      renameable: true,
      renameCurrent: dispName,
      tags: LlmModelRow.headerTags(m, !pos || ModelTree.showsQuant(m)).concat(TunedVersions.badges(m)),
      sizeText: ByteFormatter.bytes(m.totalBytes),
      actions: LlmModelRow.actions(m).concat(ModelDelete.actions(m, nameKey)),
      tuned: TunedVersions.blocks(m, nameKey),
      meta: [LlmModelRow._path(m, dispName, nameKey)]
        .concat(ModelFrameworkPin.entries(m, frameworks, { path: LlmModelRow.weightsPath(m), key: nameKey }))
        .concat(LlmModelRow.facts(m), ModelOwnSettings.lines(m), LlmModelRow.notes(m), LlmModelRow._footer(m)),
      dl: this._ownSettings ? this._ownSettings.blocks(nameKey) : [],
      ctxFit: CtxFitMatrix.entries(m, this._ctxFit.forModel(m)),
      fits: LlmModelRow.fitSlots(m),
      shards: LlmModelRow.shards(m),
    });
  }

  static fitSlots(m) {
    const path = LlmModelRow.weightsPath(m);
    return path ? [{ key: path, path }] : [];
  }

  static facts(m) {
    const g = m.gguf;
    if (g && g.parsed) {
      const facts = [];
      if (g.blockCount) facts.push({ key: 'layers', text: `${g.blockCount} layers` });
      if (g.contextLength) facts.push({ key: 'ctx', text: `native ctx ${g.contextLength.toLocaleString()}` });
      if (g.fileTypeName) facts.push({ key: 'type', text: g.fileTypeName });
      if (g.hasChatTemplate === false && !LlmModelRow.NO_TEMPLATE_ROLES.has(m.role)) {
        facts.push({ key: 'template', text: 'no chat template', title: 'The GGUF header carries no chat template; the server falls back to its default', chatTemplate: 'absent' });
      }
      if (!facts.length) return [];
      const parts = facts.flatMap((fact, index) => (index ? [ModelRowParts.text(`sep${index}`, '', 'model-meta-sep')] : [])
        .concat(ModelRowParts.text(fact.key, fact.text, 'model-meta-fact', fact.title || '', fact.chatTemplate ? { chatTemplate: fact.chatTemplate } : {})));
      return [ModelRowParts.line('facts', 'model-meta', parts)];
    }
    if (g && g.parsed === false) {
      return [ModelRowParts.line('facts', 'model-meta unreadable', [ModelRowParts.text('text', 'GGUF header unreadable: runtime split falls back to all-or-nothing')], { title: g.error || '' })];
    }
    return [];
  }

  static sidecarTags(m) {
    const fmt = ByteFormatter.bytes;
    const sharded = LlmModelRow._isSharded(m);
    const complete = sharded && m.weightsExpectedShards === m.weightsCount;
    const tag = (key, text, common, title = '') => ModelRowParts.text(key, text, common ? 'sidecar-tag common' : 'sidecar-tag', title);
    const tags = [];
    if (sharded) tags.push(tag('shards', `${m.weightsCount}/${m.weightsExpectedShards} shards${complete ? '' : ' · incomplete'}`, !complete));
    if (m.mmproj && m.mmproj.length > 0) tags.push(tag('mmproj', `mmproj · ${fmt(m.mmprojTotalBytes)}`, false));
    if (m.mtp && m.mtp.length > 0) tags.push(tag('mtp', `MTP head · ${fmt(m.mtpTotalBytes)}`, false));
    if (m.drafter && m.drafter.length > 0) {
      tags.push(tag('drafter', `${m.drafterChoice === 'file' ? 'drafter (chosen)' : 'drafter'} · ${fmt(m.drafterTotalBytes)}`, false, LlmModelRow._drafterTitle(m)));
    }
    if (m.drafterChoice === 'off') tags.push(tag('drafter-off', 'drafter off', true, 'Switched off in the Drafter dialog; the file stays on disk'));
    if (m.kind === 'mmproj-only' || m.kind === 'mtp-only') tags.push(tag('kind', `${m.kind}${m.pairing ? '' : ' (no main weights in this dir)'}`, true));
    (m.sidecars || []).forEach((sidecar, index) => tags.push(tag(`sidecar${index}`, sidecar.name, sidecar.kind === 'common-config')));
    return tags;
  }

  static _isSharded(m) {
    return m.weightsCount > 1 || (m.weightsExpectedShards && m.weightsExpectedShards > 1);
  }

  static _drafterTitle(m) {
    return m.drafter.map((d) => `${d.name}${d.blockSize ? ` (block ${d.blockSize})` : ''}`).join(', ')
      + '. Speculative decoding: the drafter proposes a block of tokens per step and the main model verifies it.';
  }

  static headerTags(m, withQuant = true) {
    const arch = m.gguf && m.gguf.parsed && m.gguf.architecture ? [{ key: 'arch', kind: 'arch', label: m.gguf.architecture }] : [];
    return (withQuant ? ModelTreeOptions.quantTags(m) : []).concat(arch, LlmModelRow.roleBadges(m), LlmModelRow.mtpBadges(m));
  }

  static speculationOf(m) {
    if (m.speculation) return m.speculation;
    if (m.drafter && m.drafter.length > 0) return 'drafter';
    return m.mtpCapable ? 'mtp' : 'none';
  }

  static mtpBadges(m) {
    if (!m.mtpCapable) return [];
    const spec = LlmModelRow.speculationOf(m);
    if (spec === 'mtp') return [ModelRowParts.badge('mtp', 'MTP', 'accent', 'Multi-Token Prediction draft branch: see the GPU-fit matrix', { mtp: 'active' })];
    const why = spec === 'drafter'
      ? 'The weights carry an MTP head, but the drafter file runs instead (a drafter always wins). Pick Built-in MTP head under Drafter to use MTP.'
      : 'The weights carry an MTP head, but speculative decoding is switched off under Drafter.';
    return [ModelRowParts.badge('mtp', 'MTP unused', 'muted', why, { mtp: 'unused' })];
  }

  static roleBadges(m) {
    const label = LlmModelRow.ROLE_LABELS[m.role];
    if (!label) return [];
    const byName = m.roleSource === 'filename';
    const reason = m.roleReason ? `${m.roleReason}.` : '';
    const title = byName
      ? `Role taken from the file name, not the GGUF header: the header could not be read or did not say. ${reason}`.trim()
      : reason || 'Role read from the GGUF header.';
    return [ModelRowParts.badge('role', label, byName ? 'muted' : '', title, { role: m.role, roleSource: m.roleSource || '' })];
  }

  static notes(m) {
    return LlmModelRow.unpaired(m).concat(LlmModelRow.pairing(m), LlmModelRow.drafterOffer(m), LlmModelRow.drafterMissing(m));
  }

  static actions(m) {
    if (!m) return [];
    const key = LlmModelRow.nameKey(m);
    const actions = [];
    if (m.tuneRef) {
      actions.push(ModelRowParts.action('tune', LlmModelRow.ACTS.tune, 'Tune', {
        target: key, tuneRef: m.tuneRef, modelLabel: m.displayName || m.name, title: 'This model\'s own settings, and where a tuned version of it is saved',
      }));
    }
    actions.push(...ModelOwnSettings.actions(m, key));
    if (m.kind === 'weights' && m.role === 'main' && Array.isArray(m.drafter)) {
      actions.push(ModelRowParts.action('drafter', LlmModelRow.ACTS.drafter, 'Drafter', { target: key }));
    }
    if (m.hubRepo) {
      actions.push(ModelRowParts.action('hub', LlmModelRow.ACTS.hubPage, 'Hugging Face page', { target: key, repo: m.hubRepo, title: `Open ${m.hubRepo} in a tab` }));
    }
    return actions;
  }

  static drafterMissing(m) {
    if (!m || !m.drafterChoiceMissing) return [];
    const name = String(m.drafterChoiceMissing).replace(/\\/g, '/').split('/').pop();
    return [ModelRowParts.line('drafter-missing', 'model-note', [
      ModelRowParts.text('a', 'The chosen drafter '),
      ModelRowParts.code('name', name),
      ModelRowParts.text('b', ' is no longer in the models folder; using the automatic pairing. Pick another under Drafter.'),
    ], { drafterMissing: '' })];
  }

  static drafterOffer(m) {
    const offer = m.drafterOffer;
    if (!offer || offer.installed || (m.drafter && m.drafter.length > 0)) return [];
    const size = offer.approxBytes ? `, ${ByteFormatter.bytes(offer.approxBytes)}` : '';
    const action = offer.engineSupported
      ? ModelRowParts.action('download', LlmModelRow.ACTS.drafterDownload, 'Download drafter', {
        target: LlmModelRow.nameKey(m), title: offer.licenseNote || '', drafterId: offer.id, modelPath: LlmModelRow.weightsPath(m) || '',
      })
      : ModelRowParts.text('gate', 'Needs a llama.cpp runtime.', 'model-drafter-gate');
    return [ModelRowParts.line('drafter-offer', 'model-note model-drafter-offer', [
      ModelRowParts.text('head', `Speculative drafter available: ${offer.label} for ${offer.target}`, 'model-drafter-head'),
      ModelRowParts.text('open', ' ('),
      ModelRowParts.code('repo', offer.repo),
      ModelRowParts.text('rest', `${size}). ${offer.blurb || ''} `),
      action,
    ], { drafterOffer: offer.id })];
  }

  static unpaired(m) {
    const list = Array.isArray(m.unpairedCompanions) ? m.unpairedCompanions : [];
    if (!list.length) return [];
    const plural = list.length > 1;
    const files = list.flatMap((c, index) => [
      ModelRowParts.text(`label${index}`, `${index ? ', ' : ''}${LlmModelRow.COMPANION_LABELS[c.kind] || 'companion'} `),
      ModelRowParts.code(`name${index}`, c.name),
    ]);
    return [ModelRowParts.line('unpaired', 'model-note', [ModelRowParts.text('lead', 'Not attached: ')].concat(files, [
      ModelRowParts.text('tail', `. More than one model in this folder could claim ${plural ? 'them' : 'it'}; rename ${plural ? 'a' : 'the'} file after the model it belongs to, or move it into that model's own folder, to attach it.`),
    ]), { unpaired: String(list.length) })];
  }

  static pairing(m) {
    const p = m.pairing;
    if (!p || p.status === 'paired' || !p.reason) return [];
    const candidates = Array.isArray(p.candidates) && p.candidates.length ? ` (${p.candidates.join(', ')})` : '';
    return [ModelRowParts.line('pairing', 'model-note', [ModelRowParts.text('text', `Listed on its own: ${p.reason}${candidates}.`)], { pairing: p.status })];
  }

  static _path(m, dispName, nameKey) {
    const dir = m.relativeDirectory && m.relativeDirectory !== '.' ? m.relativeDirectory : '';
    return { key: 'path', kind: 'path', dir, file: dispName !== nameKey ? nameKey : '' };
  }

  _frameRows(frame, frameworks) {
    return ModelTree.flatten(ModelTree.build(frame.models, { bytesOf: (m) => m.weightsTotalBytes || m.totalBytes || 0 }))
      .map((pos) => this.view(pos.item, pos, frameworks));
  }

  static _headed(rows, head) {
    if (rows.length) rows[0].heads = [head].concat(rows[0].heads);
    return rows;
  }

  static _footer(m) {
    const tags = LlmModelRow.sidecarTags(m);
    return tags.length ? [ModelRowParts.line('tags', 'model-tags', tags)] : [];
  }

  static shards(m) {
    if (!LlmModelRow._isSharded(m)) return [];
    const fmt = ByteFormatter.bytes;
    const file = (w, index, mmproj) => ({ key: `${mmproj ? 'p' : 'w'}${index}`, name: w.name, sizeText: fmt(w.sizeBytes), mmproj });
    return [{
      key: 'shards',
      summary: `${m.weightsCount} weight file${m.weightsCount === 1 ? '' : 's'}`,
      files: m.weights.map((w, index) => file(w, index, false)).concat((m.mmproj || []).map((w, index) => file(w, index, true))),
    }];
  }
}
