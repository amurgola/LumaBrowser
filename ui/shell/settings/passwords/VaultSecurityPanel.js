import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import PasswordsTemplates from './PasswordsTemplates.js';

export default class VaultSecurityPanel {
  static AUDIT_ROWS = 20;

  static DEFAULT_LOCK = { set: false, unlocked: true, idleMinutes: 15 };

  static EMPTY_LOCK_FORM = { open: false, mode: 'set', current: '', next: '', confirm: '', error: '' };

  static EMPTY_UNLOCK = { open: false, password: '', error: '' };

  constructor({ feedback }) {
    this._feedback = feedback;
    this._state = { ...VaultSecurityPanel.DEFAULT_LOCK };
    this._pending = null;
    this._listeners = [];
    this._view = new ResonantView({
      templates: PasswordsTemplates.TEMPLATES,
      state: {
        lock: VaultSecurityPanel.lockView(this._state),
        allowExternal: false,
        audit: [],
        lockForm: { ...VaultSecurityPanel.EMPTY_LOCK_FORM },
      },
      handlers: {
        openSet: () => this._openForm(this._state.set ? 'change' : 'set'),
        openRemove: () => this._openForm('remove'),
        lockNow: async () => { await this._api.lock(); await this.refresh(); },
        cancelLockForm: () => { this._view.state.lockForm.open = false; },
        submitLockForm: (_, event) => { event.preventDefault(); this._submitForm(); },
        setIdle: () => this._api.setAutoLock(Number(this._view.state.lock.idleMinutes)),
        setExternal: () => this._api.setAllowExternal(this._view.state.allowExternal),
        clearAudit: async () => { await this._api.auditClear(); await this.refresh(); },
      },
    });
    this._unlockView = new ResonantView({
      state: { unlock: { ...VaultSecurityPanel.EMPTY_UNLOCK } },
      handlers: {
        submitUnlock: (_, event) => { event.preventDefault(); this._submitUnlock(); },
        cancelUnlock: () => this._finishUnlock(false),
      },
    });
  }

  install() {
    this._api = window.vaultAPI;
    const section = document.getElementById('gsVaultLockSection');
    const unlockHost = document.getElementById('gsVaultUnlockHost');
    if (!this._api || !section || !unlockHost) return false;
    this._view.mount(section);
    this._unlockView.mount(unlockHost);
    document.addEventListener('settings:open', () => this.refresh());
    document.addEventListener('settings:close', () => this._finishUnlock(false));
    const tab = document.querySelector('.settings-tab[data-tab="passwords"]');
    if (tab) tab.addEventListener('click', () => this.refresh());
    return true;
  }

  onChange(fn) {
    this._listeners.push(fn);
  }

  get state() {
    return this._state;
  }

  async refresh() {
    let status = {};
    try { status = (await this._api.status()) || {}; } catch (_) { status = {}; }
    this._state = status.lock || { ...VaultSecurityPanel.DEFAULT_LOCK };
    this._view.state.allowExternal = !!status.allowExternal;
    try { this._audit = (await this._api.auditList()) || []; } catch (_) { this._audit = []; }
    this.render();
    for (const fn of this._listeners) fn(this._state);
  }

  static stateText(s) {
    if (!s.set) return 'Not set. Anything you allow the assistant to use works without an extra check.';
    return s.unlocked ? `Set and unlocked. Locks after ${s.idleMinutes} minutes without use.` : 'Set and locked.';
  }

  render() {
    this._view.set({
      lock: VaultSecurityPanel.lockView(this._state),
      audit: (this._audit || []).slice(0, VaultSecurityPanel.AUDIT_ROWS).map((entry, index) => VaultSecurityPanel.auditRow(entry, index)),
    });
  }

  static lockView(s) {
    return { text: VaultSecurityPanel.stateText(s), set: !!s.set, unlocked: !!s.unlocked, idleMinutes: String(s.idleMinutes || 15) };
  }

  static auditRow(entry, index) {
    return {
      key: `${entry.at}|${index}`,
      when: new Date(entry.at).toLocaleString(),
      what: `${entry.item ? entry.item.name : 'an item'}${entry.site ? ` on ${entry.site}` : ''}`,
      callerText: `(${entry.caller})`,
      ok: !!entry.ok,
      outcome: entry.ok ? 'Filled' : 'Refused',
      reason: entry.reason == null ? '' : String(entry.reason),
    };
  }

  async request() {
    await this.refresh();
    if (!this._state.set || this._state.unlocked) return true;
    if (this._pending) return this._pending.promise;
    let resolve;
    const promise = new Promise((r) => { resolve = r; });
    this._pending = { promise, resolve };
    this._unlockView.set({ unlock: { ...VaultSecurityPanel.EMPTY_UNLOCK, open: true } });
    this._unlockView.flush();
    document.getElementById('gsVaultUnlockPass').focus();
    return promise;
  }

  async _submitUnlock() {
    const { unlock } = this._unlockView.state;
    const res = await this._api.unlock(unlock.password);
    unlock.password = '';
    if (!res || !res.success) { unlock.error = (res && res.error) || 'Could not unlock'; return; }
    this._finishUnlock(true);
    await this.refresh();
  }

  _finishUnlock(ok) {
    if (this._unlockView.isMounted) this._unlockView.state.unlock.open = false;
    const pending = this._pending;
    this._pending = null;
    if (pending) pending.resolve(ok);
  }

  _openForm(mode) {
    this._view.set({ lockForm: { ...VaultSecurityPanel.EMPTY_LOCK_FORM, mode, open: true } });
    this._view.flush();
    document.getElementById(mode === 'set' ? 'gsLockNext' : 'gsLockCurrent').focus();
  }

  async _submitForm() {
    const form = this._view.state.lockForm;
    let res;
    if (form.mode === 'remove') {
      res = await this._api.removeMasterPassword(form.current);
    } else {
      if (form.next !== form.confirm) { form.error = 'The two new passwords differ'; return; }
      res = await this._api.setMasterPassword(form.current, form.next);
    }
    if (!res || !res.success) { form.error = (res && res.error) || 'Could not save'; return; }
    this._view.set({ lockForm: { ...VaultSecurityPanel.EMPTY_LOCK_FORM } });
    this._feedback.toast(form.mode === 'remove' ? 'Master password removed' : 'Master password saved', 'ok');
    await this.refresh();
  }
}
