import ManifestCopy from './ManifestCopy.js';
import ExtCard from './ExtCard.js';

export default class ExtensionRow {
  static TOGGLE_CHANNEL = 'core.shell.toggleExtension';

  constructor({ meta, host, onChanged, onConfigure, onDelete }) {
    this._meta = meta;
    this._host = host;
    this._onChanged = onChanged;
    this._onConfigure = onConfigure;
    this._onDelete = onDelete;
  }

  card(ext, constraints, errors) {
    const constraint = constraints[ext.id] || { enabled: ext.enabled !== false, canToggle: true, reason: '' };
    return ExtCard.card(this._spec(ext, constraint, errors));
  }

  async toggle(card) {
    const newState = card.checked === true;
    card.checkDisabled = true;
    try {
      const result = await window.ipcBridge.invoke(ExtensionRow.TOGGLE_CHANNEL, card.id, newState);
      if (!result.success) {
        ExtensionRow._revert(card, newState, result.error || `Could not ${newState ? 'enable' : 'disable'} ${card.name}`);
        return;
      }
      await this._applyToggle(card.id, newState);
    } catch (e) {
      ExtensionRow._revert(card, newState, e.message);
    }
  }

  run(action, card) {
    if (action === 'configure') this._onConfigure(card.id);
    else if (action === 'delete') this._onDelete(card.id, card.name);
  }

  _spec(ext, constraint, errors) {
    const isEnabled = constraint.enabled;
    const description = ManifestCopy.clean(ext.description);
    const error = ExtensionRow._errorText(errors);
    const notRunning = isEnabled && ext.loadable === false;
    return {
      id: ext.id,
      name: ext.name,
      version: ext.version,
      summary: description,
      description,
      dim: !isEnabled,
      check: { checked: isEnabled, disabled: !constraint.canToggle, title: constraint.reason || undefined },
      status: error ? null : (notRunning ? { text: 'Not running', tone: 'warn' } : null),
      error,
      primary: isEnabled ? { action: 'configure', label: 'Configure', cls: 'ext-list-configure-btn' } : null,
      details: [{ label: 'ID', value: ext.id, mono: true }],
      tags: ExtensionRow._tags(ext.dependencies || []),
      reason: this._reasons(ext, constraint).join(' '),
      actions: constraint.deletable
        ? [{ action: 'delete', label: 'Delete', cls: 'ext-list-delete-btn', danger: true, title: 'Permanently delete this extension and its files' }]
        : [],
    };
  }

  static _tags(deps) {
    return deps.filter((d) => !d.isCore).map((d) => ({
      name: d.name,
      tone: d.installed ? 'ok' : 'bad',
      title: `Extension: ${d.name}, ${d.installed ? 'installed' : 'missing'}${d.isRequired ? ' (required)' : ' (optional)'}`,
      missing: !d.installed,
    }));
  }

  _reasons(ext, constraint) {
    const reasons = [];
    if (constraint.reason) reasons.push(constraint.reason);
    if (constraint.enabled && ext.loadable === false) {
      reasons.push(ext.unmetDependency
        ? `Not running: requires ${this._meta.displayName(ext.unmetDependency)} to be enabled.`
        : 'Not running: it failed to load when the app started.');
    }
    return reasons;
  }

  static _errorText(errors) {
    if (!errors.length) return '';
    const last = errors[errors.length - 1].error || 'Failed to start';
    const more = errors.length > 1 ? ` (+${errors.length - 1} more)` : '';
    return `${last}${more}`;
  }

  async _applyToggle(id, enabled) {
    const meta = this._meta.get(id);
    if (meta) meta.enabled = enabled;
    if (!enabled) this._host.disable(id);
    else await this._host.enable(id);
    document.dispatchEvent(new CustomEvent('extension-toggled', { detail: { id, enabled } }));
    this._onChanged();
  }

  static _revert(card, attempted, message) {
    card.checked = !attempted;
    card.checkDisabled = false;
    ExtCard.setError(card, message);
  }
}
