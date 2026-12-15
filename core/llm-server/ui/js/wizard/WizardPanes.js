import ByteFormatter from '../format/ByteFormatter.js';
import ExistingImagePlan from '../setup/ExistingImagePlan.js';
import ExistingLibraryView from '../setup/ExistingLibraryView.js';

export default class WizardPanes {
  static IMAGE_CHOICE_LIMIT = 40;

  static action(id, label, run, { tone = '', block = false, cls = '', disabled = false } = {}) {
    const classes = [tone, block ? 'luma-btn--block wz-go' : '', tone === 'link' && !cls ? 'wz-back-link' : '', cls];
    return { key: id, id, label, cls: classes.filter(Boolean).join(' '), disabled, run };
  }

  static choice(key, title, desc, run, { selected = false, badge = '', sample = '', extra = '' } = {}) {
    return { key: String(key), title, desc, badge, sample, extra, selected: selected === true, run };
  }

  static cardGroup(key, choices, { label = '', help = '' } = {}) {
    return { key, kind: 'cards', label, help, choices, columns: [] };
  }

  static speedGroup(key, columns, selectedValue, pick, { label = '', help = '' } = {}) {
    return {
      key,
      kind: 'speed',
      label,
      help,
      choices: [],
      columns: columns.map((column) => ({
        key: String(column.value),
        value: column.value,
        head: column.head,
        selected: column.value === selectedValue,
        pickLabel: column.value === selectedValue ? 'Selected' : 'This is my limit',
        run: () => pick(column.value),
      })),
    };
  }

  static questions(key, { title = '', lead = '', leadDim = false, callout = '', info = '', existing = [], groups = [], note = '', actions = [] } = {}) {
    return { key, kind: 'questions', title, lead, leadDim, callout, info, existing, groups, note, actions };
  }

  static loading(texts) {
    return { key: 'loading', kind: 'loading', steps: texts.map((text, index) => ({ key: String(index), text, state: index === 0 ? 'on' : '' })) };
  }

  static advanceLoading(pane) {
    const index = pane.steps.findIndex((step) => step.state === 'on');
    if (index < 0 || index >= pane.steps.length - 1) return;
    pane.steps[index].state = 'done';
    pane.steps[index + 1].state = 'on';
  }

  static rec(key, fields) {
    return {
      key,
      kind: 'rec',
      existingAbove: [],
      head: '',
      name: '',
      quant: '',
      quantTitle: '',
      metaLines: [],
      why: '',
      whyLines: [],
      hw: '',
      warnings: [],
      imageChoice: [],
      advanced: [],
      existing: [],
      storage: [],
      writingHelp: [],
      actions: [],
      ...fields,
    };
  }

  static lines(texts) {
    return (texts || []).map((text, index) => ({ key: String(index), text: String(text), warn: false }));
  }

  static callout(key, text, tone = '') {
    return { key, text, tone };
  }

  static progress({ phase = 'Preparing…', actions = [], bar = true, sub = '' } = {}) {
    return { key: 'progress', kind: 'progress', phase, bar, fraction: null, sub, actions };
  }

  static progressHooks(livePane) {
    const write = (values) => { const pane = livePane(); if (pane) Object.assign(pane, values); };
    return {
      onPhase: (text) => write({ phase: text }),
      onBar: (fraction, sub) => write(sub == null ? { fraction: WizardPanes._fraction(fraction) } : { fraction: WizardPanes._fraction(fraction), sub }),
      onSub: (text) => write({ sub: text }),
    };
  }

  static busyAction(pane, id, label) {
    const action = pane && pane.actions.find((entry) => entry.id === id);
    if (action) Object.assign(action, { disabled: true, label });
  }

  static done(key, { title, text, lines = [], actions = [] }) {
    return { key, kind: 'done', title, text, lines: lines.map((line, index) => ({ key: String(index), text: line.text, tone: line.tone || '' })), actions };
  }

  static error(key, { message, tone = 'bad', hint = '', sysdeps = null, actions = [], onCopy = null }) {
    const unmapped = sysdeps ? (sysdeps.missing || []).filter((missing) => !missing.pkg).map((missing) => missing.soname) : [];
    return {
      key,
      kind: 'error',
      tone,
      message,
      hint,
      aptLine: (sysdeps && sysdeps.aptLine) || '',
      copyLabel: 'Copy',
      unmapped: unmapped.length ? `Also needed but not in a known package: ${unmapped.join(', ')}` : '',
      actions,
      onCopy,
    };
  }

  static existing(view, pick, { noun, withArch, moreText }) {
    const count = view.models.length;
    return {
      key: 'existing',
      open: view.expanded === true,
      summary: `You already have ${count} ${noun}${count === 1 ? '' : 's'} on this machine. Use one instead`,
      sub: `Found ${view.bySource}. Nothing is copied or moved: LumaBrowser links to the file where it already is.`,
      rows: view.shown.map((model, index) => ({
        key: model.path || String(index),
        name: model.name,
        meta: [model.sourceLabel, withArch ? (model.archLabel || '') : null, ByteFormatter.gb(model.bytes)].filter((part) => part !== null).join(' · '),
        run: () => pick(model),
      })),
      more: view.more > 0 ? `...and ${view.more} more. ${moreText}` : '',
    };
  }

  static imageChoice(scan, plan, cls, change) {
    const choices = ExistingImagePlan.choices(scan, plan);
    if (!choices.length) return null;
    const sources = choices.reduce((counts, model) => ({ ...counts, [model.source]: (counts[model.source] || 0) + 1 }), {});
    const view = ExistingLibraryView.view({ models: choices, sources }, { limit: WizardPanes.IMAGE_CHOICE_LIMIT });
    const planned = plan.image.planned || plan.image;
    const current = plan.image.found ? view.shown.findIndex((model) => model.path === plan.image.found.path) : -1;
    return {
      key: 'imageChoice',
      cls,
      intro: `You already have ${choices.length} image model${choices.length === 1 ? '' : 's'} (${view.bySource}). Use one and skip the image download:`,
      value: current >= 0 ? String(current) : '',
      options: [
        { value: '', label: `Download the recommended model: ${planned.label || ''}${planned.approxTotalBytes ? ` (${ByteFormatter.gb(planned.approxTotalBytes)})` : ''}` },
        ...view.shown.map((model, index) => ({
          value: String(index),
          label: ['Use ' + model.name, model.archLabel || '', model.sourceLabel, ByteFormatter.gb(model.bytes), 'no download'].join(' · '),
        })),
      ],
      run: (entry) => change(entry.value === '' ? null : (view.shown[Number(entry.value)] || null)),
    };
  }

  static downloadLine(plan) {
    const total = plan.llm.approxBytes
      + ((plan.image && plan.image.approxTotalBytes) || 0)
      + ((plan.music && plan.music.approxTotalBytes) || 0);
    const have = Math.min(total, Number(plan.onDisk && plan.onDisk.totalBytes) || 0);
    if (have <= 0) return { total, have, text: `~${ByteFormatter.gb(total)} total download` };
    if (have >= total) return { total, have, text: 'Already downloaded, nothing more to fetch' };
    return { total, have, text: `~${ByteFormatter.gb(total - have)} left to download (already have ${ByteFormatter.gb(have)} of ${ByteFormatter.gb(total)})` };
  }

  static _fraction(fraction) {
    return fraction == null ? null : Math.max(0, Math.min(1, fraction));
  }
}
