import HubWidgetBase from './HubWidgetBase.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';
import WidgetDom from './WidgetDom.js';

export default class HubAgendaWidget extends HubWidgetBase {
  static REFRESH_EVENTS = ['calendar.synced', 'calendar.changed'];
  static ATTENTION_AREA = 'calendar';
  static NO_CALENDARS = 'No calendars yet. Tick the calendars of your signed-in Google or Microsoft tabs in Settings > Hub > Connections.';
  static RANGES = [{ days: 1, label: 'Today' }, { days: 7, label: 'Week' }];

  static MARKUP = HubWidgetTemplates.head('Agenda', '<span class="hub-sub hub-date" res="dateText"></span><span class="hub-spacer"></span>'
    + '<div class="hub-seg hub-range"><span res="ranges" res-use="range"></span></div>')
    + HubWidgetTemplates.ERROR_LINE
    + '<div class="hub-body hub-days"><div class="hub-empty" res="emptyText" res-display="emptyText"></div>'
    + '<div res="dayGroups" res-use="day"></div></div>';

  static TEMPLATES = {
    range: '<button type="button" res-prop="label" res-style="on ? \'is-on\' : \'\'" res-attr="{ \'data-days\': item.days }" res-onclick="res.setDays"></button>',
    day: '<div class="hub-day" res-attr="{ \'data-day\': item.day }"><div class="hub-day-label" res-prop="label"></div>'
      + '<div res-prop="lines" res-use="line" res-use-by="kind"></div></div>',
    line: '<div class="hub-event" res-style="(url ? \'has-url\' : \'\') + (past ? \' is-past\' : \'\')" '
      + 'res-attr="{ \'data-event\': item.id, title: item.source }" res-onclick="res.openEvent">'
      + '<span class="hub-event-bar" res-attr="{ style: item.color ? \'background:\' + item.color : null }"></span>'
      + '<span class="hub-event-time" res-prop="time"></span>'
      + '<span class="hub-event-main"><div class="hub-event-title" res-prop="title"></div>'
      + '<div class="hub-event-sub" res-prop="sub" res-display="sub"></div></span></div>',
    'line:now': '<div class="hub-now">now</div>',
  };

  static mount(root, host) {
    return new HubAgendaWidget(root, host).mount();
  }

  constructor(root, host) {
    super(root, host);
    this._days = 1;
  }

  get days() {
    return this._days;
  }

  _renderShell() {
    this._mountView({
      markup: HubAgendaWidget.MARKUP,
      templates: HubAgendaWidget.TEMPLATES,
      state: {
        dateText: new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }),
        ranges: this._ranges(),
        emptyText: '',
        dayGroups: [],
      },
      handlers: {
        setDays: (range) => this._setDays(range.days),
        openEvent: (line) => this._openUrl(line.url),
      },
    });
  }

  _ranges() {
    return HubAgendaWidget.RANGES.map((range) => ({ key: String(range.days), days: range.days, label: range.label, on: range.days === this._days }));
  }

  _setDays(days) {
    if (this._days === days) return;
    this._days = days;
    this.view.set({ ranges: this._ranges() });
    this.refresh();
  }

  async _load() {
    const events = (await this.host.call('listEvents', { days: this._days })) || [];
    if (!events.length) {
      try {
        const sources = await this.host.call('listCalendarSources');
        this._hasSources = !Array.isArray(sources) || sources.length > 0;
      } catch (_) {
        this._hasSources = true;
      }
    }
    return events;
  }

  _paint() {
    const groups = HubAgendaWidget._groupByDay(this._data);
    const now = Date.now();
    this.view.set({ emptyText: groups.length ? '' : this._emptyText(), dayGroups: groups.map((group) => HubAgendaWidget._dayRow(group, now)) });
  }

  _emptyText() {
    if (this._hasSources === false) return HubAgendaWidget.NO_CALENDARS;
    return this._days === 1 ? 'Nothing on the calendar today.' : 'Nothing on the calendar this week.';
  }

  static _groupByDay(events) {
    const byDay = new Map();
    for (const event of events || []) {
      const key = WidgetDom.dayKey(event.startsAt);
      if (!byDay.has(key)) byDay.set(key, []);
      byDay.get(key).push(event);
    }
    return [...byDay.keys()].sort().map((key) => ({
      key,
      events: byDay.get(key).sort((a, b) => (b.allDay - a.allDay) || String(a.startsAt).localeCompare(String(b.startsAt))),
    }));
  }

  static _dayRow(group, now) {
    const isToday = group.key === WidgetDom.dayKey(null, now);
    const nowLine = { key: 'now', kind: 'now' };
    const lines = [];
    let nowPlaced = !isToday;
    for (const event of group.events) {
      if (!nowPlaced && !event.allDay && new Date(event.startsAt).getTime() > now) {
        lines.push(nowLine);
        nowPlaced = true;
      }
      lines.push(HubAgendaWidget._eventLine(event, !event.allDay && HubAgendaWidget._endOf(event) < now));
    }
    if (!nowPlaced) lines.push(nowLine);
    return { key: group.key, day: group.key, label: WidgetDom.dayLabel(group.key, now), lines };
  }

  static _eventLine(event, past) {
    return {
      key: event.id,
      kind: '',
      id: event.id,
      url: event.url || '',
      past,
      source: event.sourceLabel || '',
      color: event.sourceColor || '',
      time: WidgetDom.formatTimeRange(event.startsAt, event.endsAt, event.allDay),
      title: event.title || '(no title)',
      sub: [event.location, event.sourceLabel].filter(Boolean).join(' / '),
    };
  }

  static _endOf(event) {
    const end = new Date(event.endsAt || event.startsAt).getTime();
    return Number.isNaN(end) ? 0 : end;
  }
}
