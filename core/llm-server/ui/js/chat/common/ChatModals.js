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
      const onKey = (event) => {
        if (event.key === 'Escape') { event.preventDefault(); close(spec.cancelValue); }
        else if (event.key === 'Enter') { event.preventDefault(); close(spec.okValue(view)); }
      };
      view = new ResonantView({
        markup: spec.markup,
        state: spec.state,
        handlers: {
          ok: () => close(spec.okValue(view)),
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
