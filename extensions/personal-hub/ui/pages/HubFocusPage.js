import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import AssistantTier from '../AssistantTier.js';
import AssistantOffNote from '../widgets/AssistantOffNote.js';
import DigestView from '../widgets/DigestView.js';
import HubTaskDetail from '../widgets/HubTaskDetail.js';
import HubWidgetStyles from '../widgets/HubWidgetStyles.js';
import FocusKeys from '../focus/FocusKeys.js';
import FocusStyles from '../focus/FocusStyles.js';
import FocusTemplates from '../focus/FocusTemplates.js';
import FocusTimer from '../focus/FocusTimer.js';
import FullscreenToggle from '../focus/FullscreenToggle.js';
import SoundPlayer from '../focus/SoundPlayer.js';
import StageDoor from '../focus/StageDoor.js';
import StageView from '../focus/StageView.js';

export default class HubFocusPage {
  static SCREEN_EVENTS = new Set(['assistant.StageChanged', 'assistant.FocusIntervalEnded']);
  static IN_HAND_EVENT = 'focus.changed';
  static SILENT = 'None';
  static OFF_TITLE = 'The assistant is off';
  static OFF_TEXT = 'Focus sessions, break-ins and the questions that need you all come here once it is on.';
  static CHECK_MS = 30000;
  static DIGEST_SLOT = 'hub-fx-digest-slot';

  static MARKUP = '<div class="hub-widget" style="flex:1;min-height:0"><div class="hub-fx" tabindex="-1">'
    + '<div class="hub-fx-bar" res-scope></div><div class="hub-fx-column">'
    + '<p class="hub-fx-context" res="inFocus" res-display="inFocus"></p>'
    + '<div class="hub-fx-stage" res="screen" res-use="fxScreen" res-use-by="kind" res-container></div>'
    + `<div class="${HubFocusPage.DIGEST_SLOT}" res-scope></div>`
    + '<div class="hub-fx-error" role="alert" res="error"></div></div></div></div>';

  static mount(root, host, options = {}) {
    return new HubFocusPage(root, host, options).mount();
  }

  constructor(root, host, { player = null, now = () => new Date(), checkMs = HubFocusPage.CHECK_MS } = {}) {
    this._root = root;
    this._host = host;
    this._doc = root.ownerDocument;
    this._door = new StageDoor(host);
    this._player = player || new SoundPlayer(this._doc.defaultView);
    this._now = now;
    this._checkMs = checkMs;
    this._snapshot = null;
    this._shownKey = null;
    this._view = null;
    this._stage = null;
    this._digest = null;
    this._off = false;
    this._tasks = new Map();
    this._loadSeq = 0;
    this._advancedFor = null;
    this._detaches = [];
    this._ticker = null;
  }

  async mount() {
    HubWidgetStyles.ensure(this._doc);
    FocusStyles.ensure(this._doc);
    this._buildShell();
    this._subscribe();
    this._detaches.push(new FocusKeys({ doc: this._doc, keysNow: () => this._keysNow(), onAny: () => this._player.unlock() }).install());
    this._ticker = setInterval(() => { this._advanceWhenOver(); }, this._checkMs);
    await this.refresh();
    return () => this.dispose();
  }

  dispose() {
    clearInterval(this._ticker);
    this._fullscreen.dispose();
    this._detail.close();
    for (const detach of this._detaches) { try { detach(); } catch (_) {} }
    this._detaches = [];
  }

  async refresh() {
    const seq = ++this._loadSeq;
    const loaded = await this._loadScreen();
    if (seq !== this._loadSeq) return;
    this._snapshot = loaded.snapshot;
    this._draw(loaded);
  }


  _buildShell() {
    this._view = new ResonantView({
      markup: HubFocusPage.MARKUP,
      templates: FocusTemplates.TEMPLATES,
      state: { inFocus: '', screen: [], error: '' },
      handlers: this._viewHandlers(),
    }).mount(this._root);
    const frame = this._root.querySelector('.hub-widget');
    this._screen = frame.querySelector('.hub-fx');
    this._column = frame.querySelector('.hub-fx-column');
    this._digestSlot = frame.querySelector(`.${HubFocusPage.DIGEST_SLOT}`);
    this._fullscreen = new FullscreenToggle({ target: this._screen, onError: (err) => this._showError(err) }).mount(frame.querySelector('.hub-fx-bar'));
    this._detail = new HubTaskDetail(frame, this._host);
  }

  _viewHandlers() {
    const handlers = { openAssistantSettings: () => AssistantOffNote.opener(this._host, this._doc)() };
    for (const name of StageView.EVENTS) handlers[name] = (item, event) => { if (this._stage) this._stage.handle(name, item, event); };
    return handlers;
  }

  _subscribe() {
    this._detaches.push(AssistantTier.onChanged(this._doc, () => this.refresh(), this._host));
    if (typeof this._host.onShown === 'function') this._detaches.push(this._host.onShown(() => this._refreshWhenOff()));
    if (typeof this._host.onEvent !== 'function') return;
    this._detaches.push(this._host.onEvent((event) => {
      if (!event) return;
      if (HubFocusPage.SCREEN_EVENTS.has(event.type)) {
        this._playCue(event.payload || {});
        this.refresh();
      } else if (event.type === HubFocusPage.IN_HAND_EVENT && this._snapshot && this._snapshot.state === 'Idle') {
        this.refresh();
      } else if (AssistantTier.isAssistantEvent(event)) {
        this._refreshWhenOff();
      }
    }));
  }

  _refreshWhenOff() {
    if (this._off) this.refresh();
  }

  _playCue({ sound, soundId }) {
    if (!sound || sound === HubFocusPage.SILENT || !soundId) return;
    this._player.play(soundId);
  }

  async _loadScreen() {
    let snapshot;
    try {
      snapshot = await this._door.snapshot();
    } catch (err) {
      const off = await AssistantTier.isOn(this._host) === false;
      return { snapshot: null, task: null, inHand: null, unavailable: off ? '' : HubFocusPage._message(err), off };
    }
    const session = snapshot && snapshot.session;
    const task = session && session.taskId ? await this._taskOf(session.taskId) : null;
    const inHand = !session && !snapshot.card ? await this._inHand() : null;
    return { snapshot, task, inHand, unavailable: '' };
  }

  async _taskOf(taskId) {
    if (this._tasks.has(taskId)) return this._tasks.get(taskId);
    let task = null;
    try {
      const found = await this._host.call('getTask', taskId);
      task = (found && found.task) || null;
    } catch (_) {
      task = null;
    }
    this._tasks.set(taskId, task);
    return task;
  }

  async _inHand() {
    try {
      const focus = await this._host.call('getFocus');
      return (focus && focus.now) || null;
    } catch (_) {
      return null;
    }
  }

  async _openTasks() {
    const [columns, tasks] = await Promise.all([this._host.call('listColumns'), this._host.call('listTasks', {})]);
    const done = new Set((columns || []).filter((column) => column.isDone || column.myPartDone).map((column) => column.key));
    return (tasks || []).filter((task) => !task.archived && !done.has(task.columnKey));
  }

  _draw(loaded) {
    const key = HubFocusPage._screenKey(loaded);
    if (key === this._shownKey) return;
    this._shownKey = key;
    this._off = !!loaded.off;
    this._stage = new StageView({
      ...loaded, offTitle: HubFocusPage.OFF_TITLE, offText: HubFocusPage.OFF_TEXT, handlers: this._handlers(), root: this._column,
    });
    const row = this._stage.row();
    this._view.set({ screen: [row], inFocus: this._stage.inFocusLine(), error: '' }).flush();
    this._clearDigest();
    if (this._off) return;
    if (row.kind === 'picker') this._showDigest(key);
    const target = this._stage.focusTarget(this._column);
    if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
  }

  async _showDigest(shownKey) {
    const view = new DigestView({ call: (name, args) => AssistantTier.call(this._host, name, args), now: () => this._now().getTime(), open: (entry) => this._openEntry(entry) });
    let digests;
    try {
      digests = await view.load();
    } catch (_) {
      return;
    }
    if (!digests.length || shownKey !== this._shownKey) return;
    this._digest = new ResonantView({ markup: FocusTemplates.DIGEST_HEADING }).mount(this._digestSlot);
    view.attach(this._digestSlot);
    view.paint(digests);
  }

  _clearDigest() {
    if (this._digest) this._digest.unmount();
    this._digest = null;
  }

  async _openEntry(entry) {
    if (entry.taskId) return this._detail.open(entry.taskId);
    if (!entry.threadId) return undefined;
    try {
      const opened = await this._host.call('openThread', entry.threadId);
      if (opened && opened.success === false) this._showError(opened.error || 'It could not be opened.');
    } catch (err) {
      this._showError(err);
    }
    return undefined;
  }

  _handlers() {
    return {
      answer: (cardId, actionId, input) => this._run(() => this._door.resolve(cardId, { actionId, input })),
      act: (name) => this._run(() => this._door[name]()),
      start: (subject) => this._run(() => this._door.start(subject)),
      tasks: () => this._openTasks(),
      openUrl: (url) => this._openUrl(url),
      now: this._now,
    };
  }

  async _run(fn) {
    try {
      await fn();
    } catch (err) {
      this._showError(err);
      return;
    }
    await this.refresh();
  }

  async _advanceWhenOver() {
    const session = this._snapshot && this._snapshot.session;
    if (!session || !FocusTimer.isOver(session, this._now())) return;
    const key = `${session.id}|${session.intervalIndex}|${session.intervalStartedAt}`;
    if (this._advancedFor === key) return;
    this._advancedFor = key;
    await this._run(() => this._door.advance());
  }

  _keysNow() {
    const keys = { ...(this._stage ? this._stage.keys() : {}) };
    if (this._fullscreen.available()) keys.f = () => this._fullscreen.toggle();
    return keys;
  }

  _openUrl(url) {
    try {
      const opened = this._host.openTab(url);
      if (opened && typeof opened.catch === 'function') opened.catch((err) => this._showError(err));
    } catch (err) {
      this._showError(err);
    }
  }

  _showError(err) {
    this._view.state.error = err ? HubFocusPage._message(err) : '';
  }

  static _screenKey({ snapshot, task, inHand, unavailable, off }) {
    const session = snapshot && snapshot.session;
    return JSON.stringify([
      !!off,
      unavailable,
      snapshot ? snapshot.state : null,
      snapshot && snapshot.card ? snapshot.card.id : null,
      session ? [session.id, session.state, session.intervalIndex, session.intervalStartedAt, session.intervalEndedAt || null, session.title || ''] : null,
      task ? [task.id, task.title, task.sourceLabel, task.listName] : null,
      inHand ? [inHand.id, inHand.title] : null,
    ]);
  }

  static _message(err) {
    return (err && err.message) || String(err);
  }
}
