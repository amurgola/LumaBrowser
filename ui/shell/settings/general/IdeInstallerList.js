import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import FoldGroups from './FoldGroups.js';
import SettingJump from '../SettingJump.js';
import BoundSave from './BoundSave.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class IdeInstallerList {
  static WORKING = 'Working…';

  static ROW = '<div class="gs-ide-row" res-style="item.old ? \'old\' : \'\'">'
    + '<span class="gs-ide-name" res-prop="label" res-attr="{ title: item.description || null }"></span>'
    + '<span class="gs-ide-state" res-prop="stateText" res-style="item.stale ? \'stale\' : \'\'" res-attr="{ title: item.stateTitle || null }"></span>'
    + '<span class="gs-item-slot" res-prop="actions" res-use="ideAction"></span>'
    + '</div>';

  static ACTION = UiParts.button({
    labelProp: 'label', on: 'action', cls: 'gs-action-btn', style: 'item.quiet ? \'gs-quiet-btn\' : \'\'',
    attrs: 'disabled: item.disabled === true',
  });

  static MORE = '<button type="button" class="gs-ide-more" res-prop="label" res-onclick="res.toggleOlder"></button>';

  static EMPTY = '<div class="gs-ide-empty" res-prop="label"></div>';

  static JETBRAINS = {
    ns: 'idePlugin',
    prefix: 'gsIdePlugin',
    fold: 'jetbrains',
    autoInstall: true,
    copy: {
      noun: 'Plugin', one: 'IDE', many: 'IDEs', noneShort: 'No JetBrains IDE found',
      notBundled: 'The JetBrains plugin is not bundled in this build.',
      noneFound: 'No JetBrains IDE found for this user yet. Run the IDE once, then rescan.',
      restartHint: 'Restart the IDE if it is open.',
      afterInstall: 'Restart the IDE to see the Luma tool window.',
      opFailed: 'The plugin could not be copied.',
    },
  };

  static VSCODE = {
    ns: 'vscodeExtension',
    prefix: 'gsVscodeExt',
    fold: 'vscode',
    copy: {
      noun: 'Extension', one: 'editor', many: 'editors', noneShort: 'No editor found',
      notBundled: 'The VS Code extension is not bundled in this build.',
      noneFound: 'No VS Code, VS Code Insiders, VSCodium, Cursor or Windsurf installation was found on this machine.',
      restartHint: 'Reload the editor window if it is open.',
      afterInstall: 'Reload the editor window to see Luma in the activity bar.',
      opFailed: 'The extension could not be installed.',
    },
  };

  static WINDHAWK = {
    ns: 'windhawkMods',
    prefix: 'gsWindhawk',
    fold: 'windhawk',
    copy: {
      noun: 'Mod', one: 'mod', many: 'mods', noneShort: 'Windhawk not found',
      notBundled: 'The Windhawk mods are not bundled in this build.',
      noneFound: 'Windhawk was not found on this machine.',
      restartHint: 'Manage it in Windhawk.',
      afterInstall: 'Windhawk loads it right away.',
      opFailed: 'The mod could not be installed.',
      installedVerb: 'into Windhawk',
      staleText: (ide, sourceVersion) => `Installed v${ide.installedVersion || '?'}; v${ide.version || sourceVersion} is available.`,
      updateInPlace: true,
    },
  };

  constructor({ feedback, config }) {
    this._feedback = feedback;
    this._ns = config.ns;
    this._fold = config.fold || null;
    this._foldAction = null;
    this._copy = config.copy;
    this._hasAuto = config.autoInstall === true;
    this._host = document.getElementById(`${config.prefix}Body`);
    this._status = null;
    this._busy = false;
    this._showOlder = false;
    this._view = new ResonantView({
      templates: { ideRow: IdeInstallerList.ROW, 'ideRow:more': IdeInstallerList.MORE, 'ideRow:empty': IdeInstallerList.EMPTY, ideAction: IdeInstallerList.ACTION },
      state: {
        helpReplaced: false,
        helpExtra: '',
        ide: { rows: [], autoInstall: false, autoLocked: false, installAllLocked: false },
      },
      handlers: {
        action: (entry) => this.run(entry.op, [entry.target]),
        toggleOlder: () => this._toggleOlder(),
        rescan: () => this.load(),
        installAll: () => this.run('install', []),
        saveAutoInstall: (_item, event) => this._saveAutoInstall(event.target),
      },
    });
  }

  install() {
    if (this._host) this._view.mount(this._host);
    if (this._fold) FoldGroups.onAction(this._fold, () => { if (this._foldAction) this.run(this._foldAction.op, this._foldAction.ids); });
  }

  async load() {
    if (!this._view.isMounted) return;
    let status = null;
    try { status = await window.ipcBridge.invoke(`core.settings.${this._ns}.status`); } catch (_) { status = null; }
    this._status = status;
    this._summarize(status);
    this._draw();
  }

  async run(op, ids) {
    if (this._busy) return;
    this._setBusy(true);
    try {
      const r = await window.ipcBridge.invoke(`core.settings.${this._ns}.${op}`, ids || []);
      this._report(op, r);
    } catch (e) {
      this._toast((e && e.message) || this._copy.opFailed, 'bad');
    } finally {
      this._busy = false;
      this.load();
    }
  }

  static outcome(op, r, copy) {
    const failed = (r && r.failed) || [];
    const why = failed.length && failed[0].error ? ` (${failed[0].error})` : '';
    if (!r || r.success === false) return [(r && r.error) || copy.opFailed, 'bad'];
    if (op === 'install') {
      const n = (r.installed || []).length;
      const message = n
        ? (copy.installedVerb
          ? `${n} ${n === 1 ? copy.one : copy.many} installed ${copy.installedVerb}. ${copy.afterInstall}${failed.length ? ` ${failed.length} failed${why}.` : ''}`
          : `${copy.noun} installed in ${n} ${n === 1 ? copy.one : copy.many}. ${copy.afterInstall}${failed.length ? ` ${failed.length} failed${why}.` : ''}`)
        : `Nothing was installed${why}.`;
      return [message, failed.length || !n ? 'bad' : 'ok'];
    }
    const n = (r.removed || []).length;
    const removed = copy.installedVerb ? `${n} ${n === 1 ? copy.one : copy.many} removed.` : `${copy.noun} removed from ${n} ${n === 1 ? copy.one : copy.many}.`;
    return [n ? removed : `Nothing was removed${why}.`, failed.length ? 'bad' : undefined];
  }

  static summary(s, copy) {
    if (!s || s.success === false || !s.available) return { text: 'Not available', attention: false, action: null };
    const { newest } = IdeInstallerList.split(s.ides);
    if (!newest.length) return { text: copy.noneShort || 'None found', attention: false, action: null };
    const installed = newest.filter((ide) => ide.installed);
    const stale = installed.filter((ide) => !ide.current);
    const count = (n) => `${n} ${n === 1 ? copy.one : copy.many}`;
    if (stale.length && copy.updateInPlace) {
      return { text: `Update available for ${count(stale.length)}`, attention: true, action: { label: 'Update', op: 'install', ids: stale.map((ide) => ide.id) } };
    }
    if (!installed.length) return { text: 'Not installed', attention: false, action: { label: 'Install', op: 'install', ids: [] } };
    const all = installed.length === newest.length;
    const base = copy.installedVerb
      ? (all ? `${count(installed.length)} installed` : `${installed.length} of ${count(newest.length)} installed`)
      : (all ? `Installed in ${count(installed.length)}` : `Installed in ${installed.length} of ${count(newest.length)}`);
    return { text: stale.length ? `${base}, updates on next start` : base, attention: false, action: null };
  }

  static split(ides) {
    const list = Array.isArray(ides) ? ides : [];
    return { newest: list.filter((ide) => ide.latest !== false), older: list.filter((ide) => ide.latest === false) };
  }

  static olderLabel(count, shown) {
    if (shown) return 'Hide older versions';
    return `Show ${count} older version${count === 1 ? '' : 's'}`;
  }

  _report(op, r) {
    const [message, kind] = IdeInstallerList.outcome(op, r, this._copy);
    this._toast(message, kind);
  }

  _toast(message, kind) {
    if (kind !== 'bad') { this._feedback.toast(message, kind); return; }
    this._feedback.toast(message, kind, { action: SettingJump.action(`general.${this._fold}.list`, `Show ${this._copy.many}`) });
  }

  async _saveAutoInstall(control) {
    const ide = this._view.state.ide;
    const enabled = ide.autoInstall;
    const wasBusy = this._busy;
    if (!wasBusy) this._setBusy(true);
    try {
      await BoundSave.save({
        write: () => (wasBusy
          ? { success: false, error: 'Still working on the last change.' }
          : window.ipcBridge.invoke(`core.settings.${this._ns}.setAutoInstall`, enabled)),
        revert: () => { ide.autoInstall = !enabled; },
        control,
        feedback: this._feedback,
        saved: (result) => { if (enabled) this._report('install', result); },
      });
    } finally {
      if (!wasBusy) this._busy = false;
    }
    if (!wasBusy) this.load();
  }

  _summarize(s) {
    if (!this._fold) return;
    const sum = IdeInstallerList.summary(s, this._copy);
    this._foldAction = sum.action;
    FoldGroups.summarize(this._fold, sum.text, { attention: sum.attention });
    FoldGroups.setAction(this._fold, sum.action ? { label: this._busy ? IdeInstallerList.WORKING : sum.action.label, disabled: this._busy } : null);
  }

  _setBusy(on) {
    this._busy = on;
    if (this._fold && this._foldAction) FoldGroups.setAction(this._fold, { label: on ? IdeInstallerList.WORKING : this._foldAction.label, disabled: on });
    this._draw();
  }

  _toggleOlder() {
    this._showOlder = !this._showOlder;
    this.load();
  }

  _draw() {
    if (!this._view.isMounted) return;
    const s = this._status;
    const available = !!s && s.success !== false && !!s.available;
    const ide = this._view.state.ide;
    this._view.set({ helpReplaced: !available, helpExtra: IdeInstallerList.helpExtra(s, this._copy) });
    if (this._hasAuto) {
      ide.autoInstall = available && !!s.autoInstall;
      ide.autoLocked = !available || this._busy;
    }
    const rows = available ? IdeInstallerList.rows(s, this._copy, { showOlder: this._showOlder, busy: this._busy }) : [];
    ide.installAllLocked = !available || this._busy || !rows.some((row) => row.kind === 'ide');
    ide.rows = rows;
  }

  static helpExtra(s, copy) {
    if (!s || s.success === false || !s.available) return (s && s.error) || copy.notBundled;
    return (s.sourceVersion ? ` ${copy.noun} version ${s.sourceVersion}.` : '') + (s.summary ? ` ${s.summary}` : '');
  }

  static rows(s, copy, { showOlder = false, busy = false } = {}) {
    const { newest, older } = IdeInstallerList.split(s.ides);
    if (!newest.length && !older.length) return [{ key: 'empty', kind: 'empty', label: s.emptyReason || copy.noneFound }];
    const row = (ide) => IdeInstallerList._row(ide, s.sourceVersion, copy, busy);
    const rows = newest.map(row);
    if (!older.length) return rows;
    rows.push({ key: 'more', kind: 'more', label: IdeInstallerList.olderLabel(older.length, showOlder) });
    if (showOlder) rows.push(...older.map(row));
    return rows;
  }

  static stateText(ide, sourceVersion, copy) {
    if (!ide.installed) return 'Not installed';
    if (ide.current) return `Installed${ide.installedVersion ? ` (v${ide.installedVersion})` : ''}`;
    if (copy.staleText) return copy.staleText(ide, sourceVersion);
    return `Installed v${ide.installedVersion || '?'}, will update to v${sourceVersion} on next start.`;
  }

  static _row(ide, sourceVersion, copy, busy) {
    const action = (op, label, quiet = false) => ({
      key: `${op}:${label}`, id: op, op, target: ide.id, label: busy ? IdeInstallerList.WORKING : label, quiet, disabled: busy,
    });
    const actions = [];
    if (copy.updateInPlace && ide.installed && !ide.current) actions.push(action('install', 'Update'));
    actions.push(ide.installed ? action('uninstall', 'Remove', true) : action('install', 'Install'));
    return {
      key: ide.id,
      kind: 'ide',
      label: ide.label,
      description: ide.description || '',
      old: ide.latest === false,
      stateText: IdeInstallerList.stateText(ide, sourceVersion, copy),
      stale: !!(ide.installed && !ide.current),
      stateTitle: ide.installed && ide.current ? copy.restartHint : '',
      actions,
    };
  }
}
