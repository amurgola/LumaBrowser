import AssistantTier from '../AssistantTier.js';

import HubWidgetBase from './HubWidgetBase.js';
import HubTaskDetail from './HubTaskDetail.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';
import StatusPicker from './StatusPicker.js';
import TaskChrome from './TaskChrome.js';
import WaitingOnPanel from './WaitingOnPanel.js';
import WidgetDom from './WidgetDom.js';

export default class HubBoardWidget extends HubWidgetBase {
  static ATTENTION_AREA = 'tasks';
  static REFRESH_EVENTS = ['task.changed', 'board.changed'];
  static TICK_MS = 60000;
  static ALL_SOURCES = '*';
  static LOCAL_TARGET = '';
  static TARGET_SEPARATOR = '::';
  static TARGET_STORAGE_KEY = 'hub.board.addTarget';
  static PSEUDO_PREFIX = '~';
  static ADD_PLACEHOLDER = '+ Add a task';
  static NO_COLUMNS = 'No board columns. Add some in Settings > Hub.';

  static MARKUP = HubWidgetTemplates.head('Task board', ''
    + '<div class="hub-chips hub-sources" res="sources" res-use="sourceChip" res-container></div>'
    + '<span class="hub-spacer"></span>'
    + `<span class="hub-waiting-slot">${WaitingOnPanel.ACTION}</span>`
    + '<span class="hub-sub hub-total" res="totalText"></span>'
    + '<span class="hub-hidden-slot"><button class="hub-toggle hub-show-hidden" res-display="hiddenCount > 0" '
    + 'res-style="showHidden ? \'is-on\' : \'\'" res-attr="{ title: showHidden ? \'Stop showing hidden tasks\' : \'Show the tasks you hid\', '
    + '\'aria-pressed\': showHidden ? \'true\' : \'false\' }" res-onclick="res.toggleShowHidden">'
    + `${TaskChrome.iconSlot('hiddenIcon', 'res')}<span res="hiddenText"></span></button></span>`)
    + HubWidgetTemplates.ERROR_LINE
    + '<div class="hub-body hub-lanes" res="lanes" res-use="lane" res-use-by="kind" res-empty="noColumns" res-container></div>';

  static SOURCE_CHIP = '<button class="hub-chip" res-style="on ? \'is-on\' : \'\'" res-attr="{ \'data-source\': item.value, title: item.title }" '
    + 'res-onclick="res.filterSource"><span class="hub-swatch" res-display="item.color" res-attr="{ style: \'background:\' + item.color }"></span>'
    + '<span class="hub-chip-label" res-prop="label"></span><span class="hub-chip-n" res-prop="count"></span></button>';

  static LANE = '<div class="hub-lane" res-style="(isDone ? \'is-done \' : \'\') + (over ? \'is-over\' : \'\')" res-attr="{ \'data-column\': item.columnKey }" '
    + 'res-ondragover="res.dragOver" res-ondragleave="res.dragLeave" res-ondrop="res.drop">'
    + '<div class="hub-lane-head"><span res-prop="title"></span><span class="hub-count" res-prop="count"></span><span class="hub-spacer"></span>'
    + '<button class="hub-lane-action hub-hide-all" res-display="hideAllIds.length > 0" res-attr="{ title: item.hideAllTitle }" res-onclick="res.hideAll">Hide all</button></div>'
    + '<div class="hub-lane-add" res-style="busy ? \'is-busy\' : \'\'" res-attr="{ \'data-column\': item.columnKey }">'
    + '<input type="text" res-prop="draft" res-attr="{ placeholder: item.placeholder, \'aria-label\': \'Add a task to \' + item.title, disabled: item.busy }" res-onkeydown="res.quickAddKey">'
    + '<label class="hub-target"><span>Add to</span><select aria-label="Where the task is created" res-prop="target" res-options="targetOptions" res-onchange="res.pickTarget"></select></label></div>'
    + '<div class="hub-lane-body" res-style="dropEnd ? \'is-drop-end\' : \'\'" res-prop="cards" res-use="card" res-empty="laneEmpty"></div>'
    + '</div>';

  static PSEUDO_LANE = '<div class="hub-lane is-pseudo" res-attr="{ \'data-column\': item.columnKey }">'
    + `<div class="hub-lane-head">${TaskChrome.STATUS_PILL}<span class="hub-count" res-prop="count"></span></div>`
    + '<div class="hub-pseudo-note" res-prop="note"></div>'
    + '<div class="hub-pseudo-actions"><button class="hub-btn hub-make-column" res-attr="{ title: item.makeTitle }" res-onclick="res.makeColumn">Make column</button>'
    + '<select class="hub-merge" res-prop="mergeChoice" res-options="mergeOptions" res-attr="{ \'aria-label\': item.mergeLabel }" res-onchange="res.mergeStatus"></select></div>'
    + '<div class="hub-lane-body" res-prop="cards" res-use="card"></div>'
    + '</div>';

  static CARD = '<div class="hub-card" draggable="true" '
    + 'res-style="(hidden ? \'is-hidden \' : \'\') + (dragging ? \'is-dragging \' : \'\') + (dropBefore ? \'is-drop-before\' : \'\')" '
    + 'res-attr="{ \'data-task\': item.id, style: item.sourceStyle }" res-onclick="res.openCard" res-ondragstart="res.dragStart" res-ondragend="res.dragEnd">'
    + '<div class="hub-card-title" res-prop="title"></div>'
    + `<div class="hub-card-status" res-display="statusText">${TaskChrome.STATUS_PILL}</div>`
    + '<div class="hub-card-meta">'
    + '<span class="hub-dot" res-display="priority" res-style="priority ? \'p-\' + priority : \'\'" res-attr="{ title: \'Priority: \' + item.priority }"></span>'
    + '<span class="hub-card-where" res-prop="where" res-attr="{ title: item.whereTitle }"></span>'
    + '<span class="hub-due" res-prop="dueText" res-display="dueText" res-style="overdue ? \'is-overdue\' : \'\'"></span>'
    + '<span class="hub-sync-error" res-display="syncError" res-attr="{ title: item.syncError }">sync failed</span>'
    + '<span class="hub-pending" res-display="pendingTitle" res-attr="{ title: item.pendingTitle }">sync pending</span>'
    + '<span class="hub-avatars" res-prop="avatars" res-use="avatar" res-display="avatars.length > 0" res-attr="{ title: item.avatarsTitle }"></span>'
    + '</div>'
    + '<button class="hub-card-hide" res-attr="{ title: item.hideLabel, \'aria-label\': item.hideLabel }" res-onclick="res.toggleCardHidden">'
    + `${TaskChrome.iconSlot('hideIcon')}</button>`
    + '</div>';

  static mount(root, host) {
    return new HubBoardWidget(root, host).mount();
  }

  constructor(root, host) {
    super(root, host);
    this._filter = HubBoardWidget.ALL_SOURCES;
    this._showHidden = false;
    this._dragging = null;
    this._paintPending = false;
    this._targets = [];
    this._addTarget = HubBoardWidget._storedTarget();
    this._picker = new StatusPicker(root);
    this._detail = new HubTaskDetail(root, host, { onChange: () => this._scheduleRefresh(), onHide: (id, hidden) => this._setHidden([id], hidden) });
    this._waiting = new WaitingOnPanel(root, host, { onToggle: (open) => { if (this.view) this.view.state.waitingOpen = open; } });
    this._detachAssistant = () => {};
  }

  dispose() {
    this._detachAssistant();
    this._detail.close();
    this._waiting.close();
    this._picker.close();
    super.dispose();
  }

  _renderShell() {
    this._mountView({
      markup: HubBoardWidget.MARKUP,
      templates: {
        sourceChip: HubBoardWidget.SOURCE_CHIP,
        lane: HubBoardWidget.LANE,
        'lane:pseudo': HubBoardWidget.PSEUDO_LANE,
        card: HubBoardWidget.CARD,
        avatar: TaskChrome.AVATAR,
        laneEmpty: '<div class="hub-lane-empty">Nothing here</div>',
        noColumns: `<div class="hub-empty">${HubBoardWidget.NO_COLUMNS}</div>`,
      },
      state: {
        sources: [], totalText: '', hiddenCount: 0, hiddenText: '', showHidden: false, hiddenIcon: TaskChrome.ICONS.hide,
        assistantOn: false, waitingOpen: false, lanes: [], targetOptions: HubBoardWidget._targetOptions([]), mergeOptions: [],
      },
      handlers: {
        filterSource: (chip) => this._setFilter(chip.value),
        toggleShowHidden: () => this._toggleShowHidden(),
        toggleWaiting: (item, event) => this._waiting.toggle(event.currentTarget),
        hideAll: (lane) => this._setHidden([...lane.hideAllIds], true),
        quickAddKey: (lane, event) => this._quickAddKey(lane, event),
        pickTarget: (lane) => this._rememberTarget(lane.target),
        makeColumn: (lane) => this.act(() => this.host.call('addStatusColumn', lane.status)),
        mergeStatus: (lane) => { if (lane.mergeChoice) this.act(() => this.host.call('linkStatus', lane.status, lane.mergeChoice)); },
        openCard: (card) => this._detail.open(card.id),
        toggleCardHidden: (card, event) => { event.stopPropagation(); this._setHidden([card.id], !card.hidden); },
        dragStart: (card, event) => this._onDragStart(card, event),
        dragEnd: (card) => { card.dragging = false; this._endDrag(); },
        dragOver: (lane, event) => this._onDragOver(lane, event),
        dragLeave: (lane, event) => this._onDragLeave(lane, event),
        drop: (lane, event) => this._onDrop(lane, event),
      },
    });
  }

  async _load() {
    this._refreshTargets();
    this._refreshWaitingAction();
    const [columns, tasks] = await Promise.all([this.host.call('listColumns'), this.host.call('listTasks', { includeHidden: true })]);
    return { columns: columns || [], tasks: (tasks || []).filter((t) => !t.archived) };
  }

  _subscribe() {
    super._subscribe();
    this._detachAssistant = AssistantTier.onChanged(this.root.ownerDocument, () => this._refreshWaitingAction(), this.host);
  }

  async _refreshWaitingAction() {
    const on = await AssistantTier.isOn(this.host);
    if (this._disposed) return;
    this.view.state.assistantOn = on === true;
  }

  _paint() {
    if (this._dragging) {
      this._paintPending = true;
      return;
    }
    this._paintPending = false;
    const { columns, tasks } = this._data;
    const colors = TaskChrome.sourceColors(tasks);
    const sources = this._sourceChips(tasks, colors);
    const inSource = tasks.filter((t) => this._matchesFilter(t));
    const shownCount = inSource.filter((t) => !t.hidden).length;
    const hiddenCount = inSource.length - shownCount;
    if (!hiddenCount) this._showHidden = false;
    const visible = inSource.filter((t) => this._showHidden || !t.hidden);
    this.view.set({
      sources,
      totalText: `${shownCount} task${shownCount === 1 ? '' : 's'}`,
      hiddenCount,
      hiddenText: `${hiddenCount} hidden`,
      showHidden: this._showHidden,
      hiddenIcon: TaskChrome.ICONS[this._showHidden ? 'show' : 'hide'],
      mergeOptions: [{ value: '', label: 'Merge into...' }, ...columns.map((c) => ({ value: c.key, label: c.title }))],
      lanes: columns.length ? this._laneRows(columns, visible, colors) : [],
    });
  }


  _sourceChips(tasks, colors) {
    const sources = new Map();
    for (const t of tasks) {
      const key = TaskChrome.sourceKey(t);
      if (!sources.has(key)) sources.set(key, { label: t.sourceId ? (t.sourceLabel || t.sourceId) : 'Local', count: 0 });
      if (!t.hidden) sources.get(key).count += 1;
    }
    if (sources.size < 2) {
      this._filter = HubBoardWidget.ALL_SOURCES;
      return [];
    }
    if (this._filter !== HubBoardWidget.ALL_SOURCES && !sources.has(this._filter)) this._filter = HubBoardWidget.ALL_SOURCES;
    const total = [...sources.values()].reduce((n, s) => n + s.count, 0);
    const ordered = [...sources.entries()].sort(([a, x], [b, y]) => HubBoardWidget._sourceOrder(a, x, b, y));
    return [this._chip('All', HubBoardWidget.ALL_SOURCES, total, null), ...ordered.map(([key, s]) => this._chip(s.label, key, s.count, colors[key]))];
  }

  static _sourceOrder(keyA, a, keyB, b) {
    if (keyA === TaskChrome.LOCAL) return 1;
    if (keyB === TaskChrome.LOCAL) return -1;
    return a.label.localeCompare(b.label);
  }

  _chip(label, value, count, color) {
    return { key: value, value, label, count: String(count), color: color || '', on: this._filter === value, title: `${count} task${count === 1 ? '' : 's'}` };
  }

  _setFilter(value) {
    this._filter = value;
    this._paint();
  }

  _toggleShowHidden() {
    this._showHidden = !this._showHidden;
    this._paint();
  }

  _matchesFilter(task) {
    if (this._filter === HubBoardWidget.ALL_SOURCES) return true;
    return TaskChrome.sourceKey(task) === this._filter;
  }


  _laneRows(columns, visible, colors) {
    const lanes = columns.map((column) => this._laneRow(column, visible.filter((t) => t.columnKey === column.key), colors));
    return lanes.concat(HubBoardWidget._pseudoGroups(visible).map((group) => this._pseudoLaneRow(group, colors)));
  }

  _laneRow(column, tasks, colors) {
    const before = this._laneOf(column.key);
    const shownIds = tasks.filter((t) => !t.hidden).map((t) => t.id);
    return {
      key: column.key,
      kind: 'column',
      columnKey: column.key,
      title: column.title,
      isDone: !!column.isDone,
      count: String(shownIds.length),
      hideAllIds: column.isDone ? shownIds : [],
      hideAllTitle: `Hide the ${shownIds.length} task${shownIds.length === 1 ? '' : 's'} in ${column.title}`,
      draft: before ? before.draft : '',
      busy: before ? before.busy : false,
      placeholder: before ? before.placeholder : HubBoardWidget.ADD_PLACEHOLDER,
      target: this._defaultTarget(),
      over: false,
      dropEnd: false,
      cards: tasks.map((t) => this._cardRow(t, colors, { done: !!column.isDone })),
    };
  }

  static isPseudo(columnKey) {
    return String(columnKey || '').startsWith(HubBoardWidget.PSEUDO_PREFIX);
  }

  static _pseudoGroups(tasks) {
    const groups = new Map();
    for (const t of tasks) {
      if (!HubBoardWidget.isPseudo(t.columnKey)) continue;
      if (!groups.has(t.columnKey)) groups.set(t.columnKey, { key: t.columnKey, status: t.remoteStatus, color: t.remoteStatusColor, tasks: [], sources: new Set() });
      const group = groups.get(t.columnKey);
      group.tasks.push(t);
      if (t.sourceLabel) group.sources.add(t.sourceLabel);
    }
    return [...groups.values()].sort((a, b) => String(a.status).localeCompare(String(b.status)));
  }

  _pseudoLaneRow(group, colors) {
    const sources = [...group.sources].join(', ');
    return {
      key: group.key,
      kind: 'pseudo',
      columnKey: group.key,
      status: group.status,
      ...TaskChrome.statusFields({ remoteStatus: group.status, remoteStatusColor: group.color, sourceLabel: sources }),
      count: String(group.tasks.filter((t) => !t.hidden).length),
      note: `${sources || 'ClickUp'} status with no column yet`,
      makeTitle: `Add a "${group.status}" column to the board`,
      mergeLabel: `Merge "${group.status}" into a column`,
      mergeChoice: '',
      cards: group.tasks.map((t) => this._cardRow(t, colors)),
    };
  }

  _cardRow(task, colors, { done = false } = {}) {
    const where = [task.sourceId ? task.sourceLabel : '', task.listName].filter(Boolean).join(' / ');
    const names = TaskChrome.names(task.assignees);
    return {
      key: task.id,
      id: task.id,
      title: task.title || 'Untitled task',
      hidden: !!task.hidden,
      dragging: false,
      dropBefore: false,
      sourceStyle: `--hub-source:${colors[TaskChrome.sourceKey(task)] || TaskChrome.LOCAL_COLOR}`,
      ...TaskChrome.statusFields(task),
      priority: task.priority || '',
      where: where || 'Local',
      whereTitle: where || 'Local task',
      dueText: task.dueAt ? WidgetDom.formatDate(task.dueAt) : '',
      overdue: !done && !task.hidden && !!task.dueAt && new Date(task.dueAt).getTime() < Date.now(),
      syncError: task.syncError || '',
      pendingTitle: !task.syncError && task.pendingStatus ? `Moving to "${task.pendingStatus}" has not reached the tracker yet` : '',
      avatars: TaskChrome.avatarRows(task.assignees),
      avatarsTitle: names.join(', '),
      hideLabel: task.hidden ? 'Show on the board' : 'Hide from the board',
      hideIcon: TaskChrome.ICONS[task.hidden ? 'show' : 'hide'],
    };
  }

  _laneOf(columnKey) {
    return (this.view.state.lanes || []).find((lane) => lane.key === columnKey) || null;
  }

  _setHidden(ids, hidden) {
    return this.act(() => this.host.call('setTasksHidden', ids, hidden));
  }


  _quickAddKey(lane, event) {
    if (event.key === 'Enter') this._submitQuickAdd(lane.columnKey);
    else if (event.key === 'Escape') event.currentTarget.blur();
  }

  async _submitQuickAdd(columnKey) {
    const lane = this._laneOf(columnKey);
    const title = lane ? lane.draft.trim() : '';
    if (!title || lane.busy) return;
    const target = HubBoardWidget._parseTarget(lane.target);
    const payload = { title, columnKey };
    if (target) Object.assign(payload, target);
    lane.draft = '';
    if (target) Object.assign(lane, { busy: true, placeholder: `Adding to ${this._targetLabel(target.sourceId)}...` });
    try {
      const result = await this.host.call('createTask', payload);
      if (result && result.needsStatus) {
        const list = this._targetListName(target);
        const status = await this._askStatus({ title, sourceLabel: this._targetLabel(target.sourceId), listName: list }, result);
        if (!status) throw new Error('Not added: no ClickUp status was picked.');
        const retried = await this.host.call('createTask', { ...payload, status });
        if (retried && retried.needsStatus) throw new Error(`Not added: "${status}" could not be used for this column.`);
      }
      await this.refresh();
    } catch (err) {
      this._showError(err);
      const current = this._laneOf(columnKey);
      if (current) current.draft = title;
    } finally {
      const current = this._laneOf(columnKey);
      if (current) Object.assign(current, { busy: false, placeholder: HubBoardWidget.ADD_PLACEHOLDER });
    }
  }

  static _targetOptions(targets) {
    const options = [{ value: HubBoardWidget.LOCAL_TARGET, label: 'Local only' }];
    for (const target of targets) {
      const lists = target.lists || [];
      if (lists.length === 1) {
        options.push({ value: HubBoardWidget._targetValue(target.sourceId, lists[0].id), label: `${target.label} (ClickUp)` });
        continue;
      }
      options.push({ label: target.label, options: lists.map((list) => ({ value: HubBoardWidget._targetValue(target.sourceId, list.id), label: list.name })) });
    }
    return options;
  }

  _defaultTarget() {
    const wanted = this._wantedTarget();
    return this._targetValues().includes(wanted) ? wanted : HubBoardWidget.LOCAL_TARGET;
  }

  _wantedTarget() {
    if (this._filter === TaskChrome.LOCAL) return HubBoardWidget.LOCAL_TARGET;
    if (this._filter !== HubBoardWidget.ALL_SOURCES) {
      const remembered = HubBoardWidget._parseTarget(this._addTarget);
      if (remembered && remembered.sourceId === this._filter) return this._addTarget;
      const target = this._targets.find((t) => t.sourceId === this._filter);
      if (target && target.lists && target.lists.length) return HubBoardWidget._targetValue(target.sourceId, target.lists[0].id);
    }
    return this._addTarget || HubBoardWidget.LOCAL_TARGET;
  }

  _targetValues() {
    const values = [HubBoardWidget.LOCAL_TARGET];
    for (const target of this._targets) for (const list of target.lists || []) values.push(HubBoardWidget._targetValue(target.sourceId, list.id));
    return values;
  }

  _rememberTarget(value) {
    this._addTarget = value || HubBoardWidget.LOCAL_TARGET;
    try { window.localStorage.setItem(HubBoardWidget.TARGET_STORAGE_KEY, this._addTarget); } catch (_) {}
  }

  static _storedTarget() {
    try { return window.localStorage.getItem(HubBoardWidget.TARGET_STORAGE_KEY) || HubBoardWidget.LOCAL_TARGET; } catch (_) { return HubBoardWidget.LOCAL_TARGET; }
  }

  async _refreshTargets() {
    try {
      const targets = await this.host.call('listTaskTargets');
      if (this._disposed) return;
      this._targets = Array.isArray(targets) ? targets : [];
    } catch (_) {
      this._targets = [];
    }
    if (this._disposed) return;
    this.view.state.targetOptions = HubBoardWidget._targetOptions(this._targets);
    const target = this._defaultTarget();
    for (const lane of this.view.state.lanes) if (lane.kind === 'column') lane.target = target;
  }

  _targetListName(target) {
    const source = this._targets.find((t) => t.sourceId === target.sourceId);
    const list = source && (source.lists || []).find((l) => l.id === target.listId);
    return list ? list.name : '';
  }

  _targetLabel(sourceId) {
    const target = this._targets.find((t) => t.sourceId === sourceId);
    return target ? target.label : 'ClickUp';
  }

  static _targetValue(sourceId, listId) {
    return `${sourceId}${HubBoardWidget.TARGET_SEPARATOR}${listId}`;
  }

  static _parseTarget(value) {
    const [sourceId, listId] = String(value || '').split(HubBoardWidget.TARGET_SEPARATOR);
    return sourceId && listId ? { sourceId, listId } : null;
  }


  _onDragStart(card, event) {
    this._dragging = card.id;
    card.dragging = true;
    try { if (event.dataTransfer) event.dataTransfer.setData('text/plain', card.id); } catch (_) {}
  }

  _onDragOver(lane, event) {
    if (!this._dragging) return;
    event.preventDefault();
    if (!lane.over) lane.over = true;
    this._markDrop(lane, this._cardAfter(lane, event.currentTarget, event.clientY));
  }

  _onDragLeave(lane, event) {
    if (event.relatedTarget && event.currentTarget.contains(event.relatedTarget)) return;
    lane.over = false;
    this._clearDropMarks();
  }

  _onDrop(lane, event) {
    event.preventDefault();
    lane.over = false;
    const before = this._cardAfter(lane, event.currentTarget, event.clientY);
    const taskId = this._dragging;
    this._dragging = null;
    this._clearDropMarks();
    if (taskId) this._moveTask(taskId, lane.columnKey, before ? before.id : null);
  }

  _cardAfter(lane, laneElement, y) {
    const elements = [...laneElement.querySelectorAll('.hub-card')];
    if (elements.length !== lane.cards.length) return null;
    const index = elements.findIndex((element, i) => {
      if (lane.cards[i].id === this._dragging) return false;
      const box = element.getBoundingClientRect();
      return y < box.top + box.height / 2;
    });
    return index < 0 ? null : lane.cards[index];
  }

  _markDrop(lane, card) {
    for (const each of this.view.state.lanes) {
      const end = each === lane && !card;
      if (each.dropEnd !== end) each.dropEnd = end;
      for (const other of each.cards) if (other.dropBefore !== (other === card)) other.dropBefore = other === card;
    }
  }

  _clearDropMarks() {
    this._markDrop(null, null);
  }

  _endDrag() {
    this._dragging = null;
    for (const lane of this.view.state.lanes) if (lane.over) lane.over = false;
    this._clearDropMarks();
    if (this._paintPending && this._data) this._paint();
  }

  async _moveTask(taskId, columnKey, beforeId = null) {
    const task = ((this._data && this._data.tasks) || []).find((t) => t.id === taskId);
    if (beforeId === taskId) return;
    if (task && task.columnKey === columnKey && this._nextCardId(taskId, columnKey) === beforeId) return;
    if (task) {
      this._placeLocally(task, columnKey, beforeId);
      this._paint();
    }
    let failure = null;
    try {
      let result = await this.host.call('moveTask', taskId, columnKey, { beforeId });
      if (result && result.needsStatus) {
        const status = await this._askStatus(task, result);
        result = status ? await this.host.call('moveTask', taskId, columnKey, { beforeId, status }) : null;
      }
      if (result && result.pushError) failure = `Moved locally; tracker update failed: ${result.pushError}`;
    } catch (err) {
      failure = err;
    }
    await this.refresh();
    if (failure) this._showError(failure);
  }

  _nextCardId(taskId, columnKey) {
    const lane = this._laneOf(columnKey);
    const cards = lane ? lane.cards : [];
    const at = cards.findIndex((card) => card.id === taskId);
    return at >= 0 && at + 1 < cards.length ? cards[at + 1].id : null;
  }

  _placeLocally(task, columnKey, beforeId) {
    const tasks = this._data.tasks;
    tasks.splice(tasks.indexOf(task), 1);
    const moved = { ...task, columnKey };
    let at = beforeId ? tasks.findIndex((t) => t.id === beforeId) : -1;
    if (at < 0) {
      at = tasks.length;
      for (let i = tasks.length - 1; i >= 0; i--) {
        if (tasks[i].columnKey === columnKey) { at = i + 1; break; }
      }
    }
    tasks.splice(at, 0, moved);
  }

  _askStatus(task, reply) {
    return this._picker.pick({
      taskTitle: (task && task.title) || 'This task',
      columnTitle: reply.column ? reply.column.title : '',
      where: task ? [task.sourceLabel, task.listName].filter(Boolean).join(' / ') : '',
      statuses: reply.statuses || [],
    });
  }
}
