import DefaultsHelp from '../defaults/DefaultsHelp.js';
import DefaultsOptions from '../defaults/DefaultsOptions.js';
import DefaultsRows from '../defaults/DefaultsRows.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class FrameworkOptionRows {
  static VALUE = Object.freeze({ BOOL: 'bool', NOT: 'not', TEXT: 'text', NUMBER: 'number', OPTIONAL: 'optional' });

  static KV_FULL = 'f16';

  static TOGGLE = 'toggle';

  static CHOICE = 'choice';

  static KNOWN = Object.freeze({
    kvCacheType: { kind: 'choice', value: 'text', label: 'KV cache precision', help: 'kv' },
    maxConcurrent: { kind: 'choice', value: 'number', label: 'Concurrent predictions', help: 'parallel' },
    openvinoDevice: { kind: 'choice', value: 'optional', label: 'OpenVINO device', help: 'openvinoDevice' },
    tensorSplit: { kind: 'toggle', value: 'bool', label: 'Tensor split', caption: 'Split tensors across 2+ NVIDIA GPUs (experimental)', help: 'tensorSplit' },
    noMoeGpuCache: { kind: 'toggle', value: 'not', label: 'MoE GPU cache', caption: 'Cache hot experts in VRAM when a MoE model spills to RAM', help: 'moeGpuCache' },
    cacheReuse: { kind: 'toggle', value: 'bool', label: 'Context retention', caption: 'Keep conversation context reusable in server memory', help: 'cacheReuse' },
    usePeerGpus: { kind: 'toggle', value: 'bool', label: 'Peer GPUs', caption: 'Borrow GPUs from attached network peers', help: 'peerGpus', hint: 'peerGpus' },
    pinModelRam: { kind: 'toggle', value: 'bool', label: 'RAM pin', caption: 'Keep the default model locked in RAM', help: 'ramPin', hint: 'ramPin' },
  });

  static rows(framework, context) {
    const drawn = FrameworkOptionRows.shown(framework, context).map((option) => FrameworkOptionRows._row(framework.id, option, context));
    const rows = drawn.filter((d) => !d.isSwitch).flatMap((d) => d.rows);
    const switches = drawn.filter((d) => d.isSwitch).flatMap((d) => d.rows);
    return switches.length ? rows.concat(DefaultsRows.grid('switches', switches)) : rows;
  }

  static shown(framework, context) {
    return ((framework && framework.options) || []).filter((option) => {
      if (option.custom) return option.custom.kind === FrameworkOptionRows.TOGGLE || option.custom.kind === FrameworkOptionRows.CHOICE;
      if (!FrameworkOptionRows.KNOWN[option.id]) return false;
      return option.id !== 'pinModelRam' || context.prefs.ramPinSupported();
    });
  }

  static controlId(frameworkId, optionId) {
    return `fw-${frameworkId}-${optionId}`;
  }

  static hintOf(optionId) {
    const known = FrameworkOptionRows.KNOWN[optionId];
    return (known && known.hint) || null;
  }

  static isKvFull(value) {
    return value == null || value === '' || value === FrameworkOptionRows.KV_FULL;
  }

  static isOn(value) {
    return value === true || value === 'true';
  }

  static _row(frameworkId, option, context) {
    return option.custom
      ? FrameworkOptionRows._customRow(frameworkId, option, context)
      : FrameworkOptionRows._knownRow(frameworkId, option, context);
  }

  static _knownRow(frameworkId, option, context) {
    const known = FrameworkOptionRows.KNOWN[option.id];
    const tags = { id: FrameworkOptionRows.controlId(frameworkId, option.id), label: known.label, help: DefaultsHelp.HELP[known.help], fwOption: `${frameworkId}:${option.id}`, fwValue: known.value };
    if (known.kind === FrameworkOptionRows.TOGGLE) {
      const checked = known.value === FrameworkOptionRows.VALUE.NOT ? !option.value : !!option.value;
      const hint = known.hint && context.servesDefault ? ((context.hints || {})[known.hint] || '') : '';
      return { isSwitch: true, rows: [context.rows.toggle({ ...tags, checked, caption: known.caption, hint })] };
    }
    const { choices, current } = FrameworkOptionRows._knownChoices(option, context);
    return { isSwitch: false, rows: [context.rows.segmented({ ...tags, choices, value: current })] };
  }

  static _knownChoices(option, context) {
    if (option.id === 'maxConcurrent') {
      const parallel = DefaultsOptions.parallelValue({ maxConcurrent: option.value });
      return { choices: DefaultsOptions.parallelOptions(parallel), current: String(parallel) };
    }
    if (option.id === 'openvinoDevice') return { choices: DefaultsOptions.openvinoDeviceOptions(context.npuNames || []), current: option.value || '' };
    const full = FrameworkOptionRows.KV_FULL;
    const choices = DefaultsOptions.KV.map((choice) => (choice.id === '' ? { ...choice, id: full } : choice));
    return { choices, current: FrameworkOptionRows.isKvFull(option.value) ? full : option.value };
  }

  static _customRow(frameworkId, option, context) {
    const custom = option.custom;
    const value = option.value == null ? custom.default : option.value;
    const tags = {
      id: FrameworkOptionRows.controlId(frameworkId, option.id), label: custom.label, help: HtmlEscaper.escape(custom.help || ''), fwOption: `${frameworkId}:${option.id}`,
    };
    if (custom.kind === FrameworkOptionRows.TOGGLE) {
      return { isSwitch: true, rows: [context.rows.toggle({ ...tags, checked: FrameworkOptionRows.isOn(value), caption: custom.caption || '', note: option.note || null, fwValue: FrameworkOptionRows.VALUE.BOOL })] };
    }
    const row = context.rows.segmented({ ...tags, choices: custom.choices, value: value == null ? '' : value, fwValue: FrameworkOptionRows.VALUE.TEXT });
    const caption = FrameworkOptionRows._caption(custom.caption, option.note);
    return { isSwitch: false, rows: caption ? [row, DefaultsRows.line('caption', `${row.id}-caption`, caption)] : [row] };
  }

  static _caption(caption, note) {
    const noteText = note && note.text ? String(note.text) : '';
    if (!caption && !noteText) return null;
    return { caption: caption && noteText ? `${caption} · ` : (caption || ''), note: noteText, noteWarn: !!(note && note.tone === 'warn') };
  }
}
