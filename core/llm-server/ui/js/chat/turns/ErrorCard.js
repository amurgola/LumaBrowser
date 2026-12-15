import ChatIcons from '../ChatIcons.js';
import SettingLink from './SettingLink.js';

export default class ErrorCard {
  static KINDS = [
    { re: /^Execution timed out after/i,
      title: 'The run hit its time limit.',
      hint: 'Send "continue" to pick up where it stopped, or give this model more time per run.',
      setting: { tune: 'agentTimeoutMinutes' }, continuable: true },
    { re: /context (length|window|size)|too (long|many tokens)|maximum context|n_ctx|exceeds? the (context|limit)|prompt is too long/i,
      title: 'This conversation is too long for the model.',
      hint: 'Start a new chat, or pick a model with a larger context window.' },
    { re: /\b(401|403)\b|api[ _-]?key|unauthori[sz]ed|forbidden|invalid (x-)?api|authentication/i,
      title: 'The provider rejected the request.',
      hint: 'Check the provider\'s API key in Setup.', setting: { setup: 'settings' } },
    { re: /\b429\b|rate.?limit|quota|overloaded|too many requests/i,
      title: 'The provider is busy or rate limiting.',
      hint: 'Wait a moment, then retry.' },
    { re: /ECONNREFUSED|ENOTFOUND|ECONNRESET|EAI_AGAIN|network|fetch failed|socket hang up|timed? ?out|unreachable|offline/i,
      title: 'Could not reach the model.',
      hint: 'Check that the model server or your connection is up, then retry.' },
    { re: /no model|model not found|not loaded|no slot|failed to load/i,
      title: 'The model is not ready.',
      hint: 'Retry, or pick another model in Setup.',
      setting: { setup: 'settings', selector: '#defaultModelSelect', label: 'Choose a model' } },
  ];

  static STOPPED = 'stopped';
  static CONTINUE_TEXT = 'continue';

  constructor(ctx) {
    this._ctx = ctx;
  }

  static describe(error, meta = null) {
    const raw = String(error || '');
    if (raw === ErrorCard.STOPPED) return { title: 'Stopped before a reply.', hint: '', setting: null, continuable: false, muted: true };
    const kind = ErrorCard.KINDS.find((k) => k.re.test(raw)) || { title: 'Something went wrong.', hint: '' };
    const hosted = meta && meta.setting && typeof meta.setting === 'object' ? meta.setting : null;
    return { title: kind.title, hint: kind.hint, setting: hosted || kind.setting || null, continuable: !!kind.continuable, muted: false };
  }

  static MARKUP = '<div class="cm-error" role="alert" res-display="errorShown" res-style="errorMuted ? \'muted\' : \'\'">'
    + '<div class="cm-error-main"><div class="cm-error-title" res="errorTitle"></div>'
    + '<div class="cm-error-hint" res-display="errorHint" res="errorHint"></div>'
    + '<div class="cm-error-detail" res-display="errorDetail" res="errorDetail"></div></div>'
    + '<div class="cm-error-btns">'
    + '<button type="button" class="cm-error-btn" data-err="setting" title="Open this setting, outlined" res-display="errorSetting" '
    + 'res-onclick="res.openSetting"><span style="display:contents" res="errorSettingIcon" res-html></span><span res="errorSetting"></span></button>'
    + '<button type="button" class="cm-error-btn primary" data-err="continue" res-display="errorContinue" res-onclick="res.continueRun">Continue</button>'
    + '<button type="button" class="cm-error-btn primary" data-err="retry" res-display="errorRetry" res-onclick="res.regenerate">'
    + `${ChatIcons.retry}<span>Retry</span></button></div></div>`;

  model(m) {
    const d = ErrorCard.describe(m.error, m.errorMeta);
    const raw = String(m.error || '');
    const setting = this._setting(m, d);
    const newest = !!m.error && this._newest(m);
    return {
      errorShown: !!m.error,
      errorMuted: d.muted,
      errorTitle: d.title,
      errorHint: d.hint || '',
      errorDetail: raw && raw !== ErrorCard.STOPPED ? raw : '',
      errorSetting: setting ? SettingLink.label(setting) : '',
      errorSettingIcon: setting && setting.tune ? ChatIcons.sliders : ChatIcons.gear,
      errorContinue: d.continuable && newest,
      errorRetry: !d.continuable && newest,
    };
  }

  handlers(m) {
    return {
      openSetting: () => {
        const setting = this._setting(m, ErrorCard.describe(m.error, m.errorMeta));
        if (setting) this._ctx.settingLink.open(setting);
      },
      continueRun: () => { if (!this._ctx.state.busy()) this._ctx.sender.submit(ErrorCard.CONTINUE_TEXT); },
    };
  }

  _setting(m, described) {
    return this._ctx.settingLink && this._ctx.settingLink.available(described.setting) ? described.setting : null;
  }

  _newest(m) {
    const { state } = this._ctx;
    return !state.busy() && state.isNewestMessage(m);
  }
}
