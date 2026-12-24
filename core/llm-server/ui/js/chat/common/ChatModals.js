import ResonantView from '../../resonant/ResonantView.js';

export default class ChatModals {
  static MESSAGE = '<div class="cm-modal-msg" res="message"></div>';
  static CANCEL = '<button class="cm-modal-btn" data-act="cancel" res="cancelLabel" res-onclick="res.cancel"></button>';
  static OK = '<button class="cm-modal-btn" data-act="ok" res="okLabel" res-style="okTone" res-onclick="res.ok"></button>';

  static CONFIRM = `<div class="cm-modal">${ChatModals.MESSAGE}<div class="cm-modal-actions">${ChatModals.CANCEL}${ChatModals.OK}</div></div>`;
  static ALERT = `<div class="cm-modal">${ChatModals.MESSAGE}<div class="cm-modal-actions">${ChatModals.OK}</div></div>`;
  static PROMPT = '<div class="cm-modal"><div class="cm-modal-title" res="message"></div>'
    + '<input class="cm-modal-input" type="text" res="value" />'
    + `<div class="cm-modal-actions">${ChatModals.CANCEL}${ChatModals.OK}</div></div>`;

  static FIELD = '<label class="cm-form-field" res-style="item.missing ? \'is-missing\' : \'\'"><span class="cm-form-label" res-prop="label"></span>'
    + '<input class="cm-modal-input" type="text" res-prop="value" res-attr="{ \'data-field\': item.id, placeholder: item.placeholder || null }" /></label>';
  static FIELD_MULTILINE = '<label class="cm-form-field" res-style="item.missing ? \'is-missing\' : \'\'"><span class="cm-form-label" res-prop="label"></span>'
    + '<textarea class="cm-modal-input cm-form-text" rows="4" res-prop="value" res-attr="{ \'data-field\': item.id, placeholder: item.placeholder || null }"></textarea></label>';

  static FORM = '<div class="cm-modal cm-form"><div class="cm-modal-title" res="message"></div>'
    + '<div class="cm-form-fields" res="fields" res-use="formField" res-use-by="kind" res-container></div>'
    + `<div class="cm-modal-actions">${ChatModals.CANCEL}${ChatModals.OK}</div></div>`;

  static confirm(host, message, opts) {
    const o = opts || {};
    return ChatModals._run(host, {
      markup: ChatModals.CONFIRM,
      state: { message: message || '', cancelLabel: o.cancelLabel || 'Cancel', okLabel: o.confirmLabel || 'Confirm', okTone: o.danger ? 'danger' : 'primary' },
      cancelValue: false,
      okValue: () => true,
      focus: '[data-act="ok"]',
    });
  }

  static alert(host, message) {
    return ChatModals._run(host, {
      markup: ChatModals.ALERT,
      state: { message: message || '', okLabel: 'OK', okTone: 'primary' },
      cancelValue: undefined,
      okValue: () => undefined,
      focus: '[data-act="ok"]',
    });
  }

  static prompt(host, title, initial) {
    return ChatModals._run(host, {
      markup: ChatModals.PROMPT,
      state: { message: title || '', value: initial == null ? '' : String(initial), cancelLabel: 'Cancel', okLabel: 'Save', okTone: 'primary' },
      cancelValue: null,
      okValue: (view) => String(view.state.value).trim() || null,
      focus: '.cm-modal-input',
      select: true,
    });
  }

  static form(host, title, fields, opts) {
    const o = opts || {};
    const rows = (fields || []).map((field) => ({
      key: field.id, kind: field.multiline ? 'multiline' : 'line', id: field.id, label: field.label || '',
      value: field.value == null ? '' : String(field.value), placeholder: field.placeholder || '', required: !!field.required, missing: false,
    }));
    return ChatModals._run(host, {
      markup: ChatModals.FORM,
      templates: { formField: ChatModals.FIELD, 'formField:multiline': ChatModals.FIELD_MULTILINE },
      state: { message: title || '', fields: rows, cancelLabel: 'Cancel', okLabel: o.okLabel || 'Save', okTone: 'primary' },
      cancelValue: null,
      okValue: (view) => ChatModals._formValues(view),
      focus: '.cm-form-field .cm-modal-input',
      select: true,
    });
  }

  static KEEP_OPEN = Symbol('keep open');

  static _formValues(view) {
    const values = {};
    let complete = true;
    for (const field of view.state.fields) {
      values[field.id] = String(field.value == null ? '' : field.value).trim();
      field.missing = field.required && !values[field.id];
      if (field.missing) complete = false;
    }
    view.flush();
    return complete ? values : ChatModals.KEEP_OPEN;
  }

  static _run(host, spec) {
    return new Promise((resolve) => {
      const back = document.createElement('div');
      back.className = 'cm-modal-back';
      back.setAttribute('res-onclick', 'res.backdrop');
      let view = null;
      let done = false;
      const close = (value) => {
        if (done) return;
        done = true;
        document.removeEventListener('keydown', onKey, true);
        back.remove();
        view.unmount();
        resolve(value);
      };
      const accept = () => { const value = spec.okValue(view); if (value !== ChatModals.KEEP_OPEN) close(value); };
      const onKey = (event) => {
        if (event.key === 'Escape') { event.preventDefault(); close(spec.cancelValue); }
        else if (event.key === 'Enter' && !(event.target && event.target.tagName === 'TEXTAREA')) { event.preventDefault(); accept(); }
      };
      view = new ResonantView({
        markup: spec.markup,
        templates: spec.templates || {},
        state: spec.state,
        handlers: {
          ok: accept,
          cancel: () => close(spec.cancelValue),
          backdrop: (_, event) => { if (event.target === back) close(spec.cancelValue); },
        },
      }).mount(back);
      view.flush();
      document.addEventListener('keydown', onKey, true);
      (host || document.body).appendChild(back);
      setTimeout(() => ChatModals._focus(back, spec), 0);
    });
  }

  static _focus(back, spec) {
    const target = back.querySelector(spec.focus);
    if (!target) return;
    target.focus();
    if (spec.select) target.select();
  }
}
