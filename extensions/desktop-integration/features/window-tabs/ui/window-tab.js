import ResonantView from '../../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import StageInput from './StageInput.js';

class WindowTabPage {
  static HIDDEN_TEXT_MS = 45000;

  static STATE_VISIBLE_MS = 1000;

  static STATE_HIDDEN_MS = 5000;

  static TOAST_MS = 3500;

  static RESIZE_SETTLE_MS = 150;

  static CONTROL_TITLE = 'Send your clicks, keys and scrolling on the view to the window';

  static TEMPLATES = {
    wtWindow: '<li res-style="open ? \'open\' : \'\'" res-onclick="res.openWindow"><span class="w-title" res-prop="title"></span><span class="w-app" res-prop="appLabel"></span></li>',
    wtNoWindows: '<li>No other windows.</li>',
  };

  static INITIAL_STATE = {
    iconUrl: '', title: 'Window', meta: 'Live view of a desktop window in LumaBrowser.', statusKey: 'starting', statusLabel: 'Starting',
    controlOn: false, controlAllowed: true, controlTitle: WindowTabPage.CONTROL_TITLE, restoreShown: false, videoOff: false,
    overlayShown: false, overlayTitle: '', overlayText: '', overlayRestore: false, overlayRetry: false, overlayPick: false,
    textOpen: false, textNote: '', text: '', pickerOpen: false, windows: [], toastText: '',
  };

  constructor(api, search) {
    this._api = api;
    this._hwnd = Number(new URLSearchParams(search).get('hwnd')) || 0;
    this._state = null;
    this._stream = null;
    this._starting = false;
    this._iconDone = false;
    this._timers = { state: null, text: null, toast: null, resize: null };
    this._stage = document.getElementById('stage');
    this._video = document.getElementById('video');
    this._view = new ResonantView({ templates: WindowTabPage.TEMPLATES, state: { ...WindowTabPage.INITIAL_STATE }, handlers: this._handlers() })
      .mount(document.body).flush();
    this._input = new StageInput({ video: this._video, send: (event) => this._sendInput(event), isActive: () => this._controlActive() });
  }

  start() {
    this._wireWindow();
    if (!this._api) {
      this._setStatus('error', 'Unavailable');
      this._overlay('This page must run inside a LumaBrowser window tab', '');
      return;
    }
    if (!this._hwnd) {
      this._setStatus('closed', 'No window');
      this._overlay('No window chosen', 'Pick a window to show in this tab.', { pick: true });
      this._scheduleState();
      return;
    }
    this._refreshState().then(() => { this._scheduleState(); this._scheduleText(0); });
  }

  _handlers() {
    return {
      toggleControl: () => this._setControl(!this._view.state.controlOn),
      toggleText: () => this._toggleText(),
      restore: () => this._restore(),
      retry: () => { this._stopCapture(); this._refreshState(); },
      openPicker: () => this._openPicker(),
      closePicker: () => this._show({ pickerOpen: false }),
      openWindow: (row) => this._openWindow(row),
      stageMouseUp: (_, event) => this._input.mouseUp(event),
      stageMouseDown: () => { if (this._view.state.controlOn) this._stage.focus(); },
      stageWheel: (_, event) => this._input.wheel(event),
      stageKey: (_, event) => this._input.key(event),
      stageMenu: (_, event) => { if (this._view.state.controlOn) event.preventDefault(); },
    };
  }

  _wireWindow() {
    window.addEventListener('resize', () => {
      clearTimeout(this._timers.resize);
      this._timers.resize = setTimeout(() => this._refreshState(), WindowTabPage.RESIZE_SETTLE_MS);
    });
    document.addEventListener('visibilitychange', () => {
      this._scheduleState();
      this._scheduleText(WindowTabPage._visible() ? 0 : WindowTabPage.HIDDEN_TEXT_MS);
    });
    window.addEventListener('beforeunload', () => {
      this._stopCapture();
      clearTimeout(this._timers.state);
      clearTimeout(this._timers.text);
    });
  }


  async _refreshState() {
    const reply = await this._call('state', { stage: { width: this._stage.clientWidth, height: this._stage.clientHeight } });
    if (!reply || !reply.success) {
      this._setStatus('error', 'Unavailable');
      this._overlay('This tab cannot reach LumaBrowser', reply && reply.error ? reply.error : '', { retry: true });
      return;
    }
    const wasAlive = this._state && this._state.alive;
    this._state = reply;
    this._paintHeader(reply);
    this._paintControl(reply);
    if (!reply.alive) {
      this._showClosed();
      return;
    }
    this._paintAlive(reply);
    if (!wasAlive) this._scheduleText(0);
  }

  _paintHeader(reply) {
    const name = reply.app ? reply.app.name : '';
    const title = reply.title || (reply.alive ? name : '');
    document.title = title || name || 'Window';
    this._show({
      title: title || (reply.alive ? 'Untitled window' : 'Window closed'),
      meta: reply.alive ? `Live view of ${name ? `${name}'s window` : 'a desktop window'} in LumaBrowser.` : 'This window is no longer open.',
      restoreShown: !!(reply.alive && reply.minimized),
    });
  }

  _paintControl(reply) {
    const allowed = !!(reply.control && reply.control.allowed);
    const reason = (reply.control && reply.control.reason) || 'Passing input through is not available';
    this._show({ controlAllowed: allowed, controlTitle: allowed ? WindowTabPage.CONTROL_TITLE : reason });
    if (!allowed && this._view.state.controlOn) this._setControl(false);
  }

  _showClosed() {
    this._stopCapture();
    this._setStatus('closed', 'Closed');
    this._overlay('This window is no longer open', 'Pick another window to show here, or close the tab.', { pick: true });
    this._show({ text: '' });
  }

  _paintAlive(reply) {
    if (!this._iconDone) this._loadIcon();
    if (reply.minimized) {
      this._setStatus('minimized', 'Minimized');
      this._overlay('The window is minimized', 'Its picture pauses while it sits in the taskbar.', { restore: true });
    } else if (this._stream) {
      this._setStatus('live', 'Live');
      this._overlay(null);
    }
    if (!this._stream && !this._starting) this._startCapture();
  }

  _scheduleState() {
    clearTimeout(this._timers.state);
    const delay = WindowTabPage._visible() ? WindowTabPage.STATE_VISIBLE_MS : WindowTabPage.STATE_HIDDEN_MS;
    this._timers.state = setTimeout(async () => { await this._refreshState(); this._scheduleState(); }, delay);
  }

  async _loadIcon() {
    this._iconDone = true;
    const reply = await this._call('icon');
    if (!reply || !reply.dataUrl) return;
    document.getElementById('icon').href = reply.dataUrl;
    this._show({ iconUrl: reply.dataUrl });
  }


  async _startCapture() {
    if (!this._hwnd || this._starting) return;
    this._starting = true;
    this._setStatus('starting', 'Starting');
    this._overlay('Starting the capture', 'One moment.');
    try {
      const frameRate = this._state && this._state.frameRate ? this._state.frameRate : 30;
      const media = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: frameRate, max: 60 } }, audio: false });
      this._attachStream(media);
      this._setStatus('live', 'Live');
      this._overlay(null);
    } catch (err) {
      this._setStatus('error', 'No picture');
      this._overlay('The window could not be captured', WindowTabPage._message(err), { retry: true, pick: true });
    } finally {
      this._starting = false;
    }
  }

  _attachStream(media) {
    this._stream = media;
    this._video.srcObject = media;
    this._show({ videoOff: false });
    const track = media.getVideoTracks()[0];
    if (!track) return;
    track.addEventListener('ended', () => {
      this._stopCapture();
      if (this._state && this._state.alive) this._overlay('The capture ended', 'The window may have been recreated.', { retry: true });
    });
  }

  _stopCapture() {
    if (this._stream) {
      try { this._stream.getTracks().forEach((track) => track.stop()); } catch (_) {}
    }
    this._stream = null;
    this._video.srcObject = null;
    this._show({ videoOff: true });
  }


  async _refreshText() {
    if (!this._state || !this._state.alive) return;
    const reply = await this._call('text');
    if (!reply || !reply.success) {
      this._show({ textNote: (reply && reply.error) || 'The window text could not be read.' });
      return;
    }
    this._show({
      text: reply.text || '',
      textNote: reply.text ? (reply.notes || []).join('; ') : 'The window exposes no accessible text.',
    });
  }

  _scheduleText(delay) {
    clearTimeout(this._timers.text);
    this._timers.text = setTimeout(async () => {
      await this._refreshText();
      const seconds = this._state && this._state.textRefreshSec ? this._state.textRefreshSec : 10;
      this._scheduleText(WindowTabPage._visible() ? seconds * 1000 : WindowTabPage.HIDDEN_TEXT_MS);
    }, delay);
  }

  _toggleText() {
    const open = !this._view.state.textOpen;
    this._show({ textOpen: open, pickerOpen: false });
    if (open) this._scheduleText(0);
  }


  _setControl(on) {
    this._show({ controlOn: !!on });
    if (on) this._stage.focus();
    else this._input.flushTyped();
  }

  _controlActive() {
    return this._view.state.controlOn && !!this._state && !!this._state.alive;
  }

  async _sendInput(event) {
    const reply = await this._call('input', event);
    if (!reply || !reply.success) this._toast((reply && reply.error) || 'The window did not take that.');
    return reply;
  }

  async _restore() {
    const reply = await this._call('restore');
    if (!reply || !reply.success) this._toast('Windows would not bring the window back.');
  }


  async _openPicker() {
    this._show({ pickerOpen: true, textOpen: false });
    const reply = await this._call('windows');
    const list = reply && reply.success ? reply.windows : [];
    this._show({ windows: list.map((entry) => WindowTabPage._windowRow(entry)) });
  }

  static _windowRow(entry) {
    return { hwnd: entry.hwnd, title: entry.title, open: !!entry.open, appLabel: entry.open ? `${entry.app} (already a tab)` : entry.app };
  }

  async _openWindow(row) {
    const reply = await this._call('open', { hwnd: row.hwnd });
    if (!reply || !reply.success) this._toast((reply && reply.error) || 'That window could not be opened.');
  }


  async _call(name, data) {
    try {
      return await this._api.call(name, data);
    } catch (err) {
      return { success: false, error: WindowTabPage._message(err) };
    }
  }

  _setStatus(key, label) {
    this._show({ statusKey: key, statusLabel: label });
  }

  _overlay(title, text, { restore = false, retry = false, pick = false } = {}) {
    if (!title) {
      this._show({ overlayShown: false });
      return;
    }
    this._show({ overlayShown: true, overlayTitle: title, overlayText: text || '', overlayRestore: restore, overlayRetry: retry, overlayPick: pick });
  }

  _toast(message) {
    this._show({ toastText: message });
    clearTimeout(this._timers.toast);
    this._timers.toast = setTimeout(() => this._show({ toastText: '' }), WindowTabPage.TOAST_MS);
  }

  _show(values) {
    this._view.set(values).flush();
  }

  static _visible() {
    return document.visibilityState === 'visible';
  }

  static _message(err) {
    return String((err && err.message) || err);
  }
}

new WindowTabPage(window.windowTab, location.search).start();
