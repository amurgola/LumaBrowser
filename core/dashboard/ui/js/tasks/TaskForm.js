import ResonantView from '../../../../llm-server/ui/js/resonant/ResonantView.js';

export default class TaskForm {
  static INTERVALS = [
    { label: 'Every 15 minutes', minutes: 15 },
    { label: 'Every 30 minutes', minutes: 30 },
    { label: 'Every hour', minutes: 60 },
    { label: 'Every 6 hours', minutes: 360 },
    { label: 'Every 24 hours', minutes: 1440 },
  ];

  static CUSTOM = 'custom';
  static DEFAULT_MINUTES = 30;
  static MIN_CUSTOM_MINUTES = 5;
  static DEFAULT_CUSTOM_MINUTES = 45;
  static DEFAULT_TITLE = 'Scheduled update';

  static MARKUP = '<h3>New scheduled update</h3>'
    + '<input class="f-title" type="text" placeholder="Name (e.g. BTC price refresh)" res="form.title">'
    + '<textarea class="f-prompt" rows="3" data-writing-help="Dashboard task prompt" data-writing-prompt="The text is an instruction the writer gives an AI assistant for a task it runs on a schedule to fill a dashboard widget." placeholder="What should each run do? Name the data keys the widget reads and where to get the values." res="form.prompt"></textarea>'
    + '<div class="db-task-form-row">'
    + '<select class="f-interval" res="form.interval" res-options="intervals"></select>'
    + '<input class="f-custom-min" type="number" min="5" step="5" title="Interval in minutes (min 5)" res="form.customMinutes" '
    + 'res-attr="{ hidden: form.interval !== \'custom\' }">'
    + '<button class="db-primary f-create" type="button" res-onclick="res.create">Schedule</button>'
    + '</div>'
    + '<p class="db-muted">Runs wait for active chats to finish before using the model.</p>';

  constructor(api, rootId, onCreated) {
    this._api = api;
    this._rootId = rootId;
    this._onCreated = onCreated;
    this._host = null;
    this._view = new ResonantView({
      markup: TaskForm.MARKUP,
      state: { form: TaskForm._blank(), intervals: TaskForm._options() },
      handlers: { create: () => this._create() },
    });
  }

  mount(host) {
    this._host = host;
    this._view.mount(host);
    this._view.flush();
    return this;
  }

  static minutesFrom(selectValue, customValue) {
    if (selectValue !== TaskForm.CUSTOM) return parseInt(selectValue, 10);
    return Math.max(TaskForm.MIN_CUSTOM_MINUTES, parseInt(customValue, 10) || TaskForm.DEFAULT_CUSTOM_MINUTES);
  }

  async _create() {
    const form = this._view.state.form;
    const prompt = String(form.prompt || '').trim();
    if (!prompt) return this._focusPrompt();
    const r = await this._api.tasks.create({
      rootId: this._rootId,
      title: String(form.title || '').trim() || TaskForm.DEFAULT_TITLE,
      prompt,
      intervalMs: TaskForm.minutesFrom(String(form.interval), form.customMinutes) * 60000,
    });
    if (!r || !r.success || !this._view.isMounted) return undefined;
    this._view.set({ form: TaskForm._blank() });
    this._onCreated();
    return undefined;
  }

  async _focusPrompt() {
    await this._view.settled();
    const prompt = this._host && this._host.querySelector('.f-prompt');
    if (prompt) prompt.focus();
  }

  static _blank() {
    return { title: '', prompt: '', interval: String(TaskForm.DEFAULT_MINUTES), customMinutes: String(TaskForm.DEFAULT_CUSTOM_MINUTES) };
  }

  static _options() {
    return TaskForm.INTERVALS.map((interval) => ({ value: String(interval.minutes), label: interval.label }))
      .concat([{ value: TaskForm.CUSTOM, label: 'Custom…' }]);
  }
}
