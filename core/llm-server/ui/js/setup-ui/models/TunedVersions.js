import ModelTunePanel from '../../chat/composer/ModelTunePanel.js';
import Dialogs from '../../dialogs/Dialogs.js';
import ModelRowParts from '../../models/ModelRowParts.js';

export default class TunedVersions {
  static ACTS = Object.freeze({ edit: 'tuned-edit', remove: 'tuned-delete' });

  static EMPTY_NOTE = 'No settings changed yet: it runs like the model. Use Edit to set some.';

  constructor(ctx, tune) {
    this._ctx = ctx;
    this._tune = tune;
  }

  static badges(m) {
    const count = TunedVersions._profiles(m).length;
    if (!count) return [];
    return [ModelRowParts.badge('tuned', `${count} tuned`, 'muted', `${count} tuned ${count === 1 ? 'version' : 'versions'} of this model: open the row to see ${count === 1 ? 'it' : 'them'}`, { tuned: String(count) })];
  }

  static blocks(m, key) {
    const profiles = TunedVersions._profiles(m);
    if (!profiles.length) return [];
    return [{ key: 'tuned', label: 'Tuned versions', versions: profiles.map((profile) => TunedVersions._version(profile, key, m)) }];
  }

  static params(overrides) {
    const own = overrides || {};
    return ModelTunePanel.REQUEST_FIELDS.filter((field) => own[field.id] !== undefined && own[field.id] !== null)
      .map((field) => ({ key: field.id, label: field.label, value: TunedVersions._valueText(field, own[field.id]) }));
  }

  static owns(act) {
    return act === TunedVersions.ACTS.edit || act === TunedVersions.ACTS.remove;
  }

  onAction(act, entry) {
    if (act === TunedVersions.ACTS.edit) return this._edit(entry);
    if (act === TunedVersions.ACTS.remove) return this._remove(entry);
    return undefined;
  }

  _edit(entry) {
    return this._tune.open(entry.profileRef, entry.profileName, [{ ref: entry.baseRef, label: entry.baseLabel }]);
  }

  async _remove(entry) {
    const api = this._ctx.api;
    if (!(api && api.modelSettings && api.modelSettings.deleteProfile)) return;
    const sure = await Dialogs.confirm(`Chats and agents that use it fall back to another model. ${entry.baseLabel} itself stays as it is.`, {
      title: `Delete the tuned version "${entry.profileName}"?`, okLabel: 'Delete', danger: true,
    });
    if (!sure) return;
    const result = await api.modelSettings.deleteProfile(entry.profileId);
    if (result && result.success === false) await Dialogs.alert(result.error || 'The tuned version could not be deleted.');
    await this._ctx.cards.models.render();
  }

  static _profiles(m) {
    return m && Array.isArray(m.profiles) ? m.profiles : [];
  }

  static _version(profile, key, m) {
    const params = TunedVersions.params(profile.overrides);
    const target = { target: key, profileId: profile.id, profileRef: profile.ref, profileName: profile.name, baseRef: m.tuneRef, baseLabel: m.displayName || m.name };
    return {
      key: profile.id,
      id: profile.id,
      name: profile.name,
      countText: params.length ? `${params.length} ${params.length === 1 ? 'setting' : 'settings'}` : 'no changes',
      params: params.map((param) => ({ ...param, rowCls: 'model-tuned-param', labelCls: 'model-tuned-label', valueCls: 'model-tuned-value' })),
      note: params.length ? '' : TunedVersions.EMPTY_NOTE,
      actions: [
        ModelRowParts.action('edit', TunedVersions.ACTS.edit, 'Edit', { ...target, title: 'Change this version\'s settings or its name' }),
        ModelRowParts.action('delete', TunedVersions.ACTS.remove, 'Delete', { ...target, tone: 'ghost danger', title: 'Delete this tuned version; the model stays' }),
      ],
    };
  }

  static _valueText(field, value) {
    if (field.kind === 'select') {
      const option = (field.options || []).find((candidate) => candidate.id === value);
      return option ? option.label : String(value);
    }
    return field.suffix ? `${value} ${field.suffix}` : String(value);
  }
}
