import WizardTemplates from '../../../llm-server/ui/js/wizard/WizardTemplates.js';

export default class SetupWizardTemplates {
  static FRAME = '<aside class="setup-wizard__sidebar"><div class="setup-wizard__sidebar-header">'
    + '<div class="setup-wizard__brand">Set up LumaBrowser</div>'
    + '<div class="setup-wizard__brand-sub">A few choices before you start.</div></div>'
    + '<div class="setup-wizard__steps" id="setupWizardSteps" res="steps" res-use="setupWizardStep" res-container></div></aside>'
    + '<main class="setup-wizard__body" id="setupWizardBody" res="panel" res-use="setupWizardPanel" res-container></main>'
    + '<div class="setup-wizard__footer">'
    + '<div class="setup-wizard__progress-text" id="setupWizardProgress" res="progressText"></div>'
    + '<div class="setup-wizard__footer-actions">'
    + '<button class="setup-wizard__btn setup-wizard__btn--link" id="setupWizardSkipBtn" type="button" res="skipLabel" '
    + 'res-onclick="res.skip" res-attr="{ hidden: skipHidden, disabled: locked }"></button>'
    + '<button class="setup-wizard__btn setup-wizard__btn--secondary" id="setupWizardBackBtn" type="button" '
    + 'res-onclick="res.back" res-attr="{ hidden: backHidden, disabled: backDisabled || locked }">Back</button>'
    + '<button class="setup-wizard__btn setup-wizard__btn--primary" id="setupWizardNextBtn" type="button" res="nextLabel" '
    + 'res-onclick="res.next" res-attr="{ disabled: nextDisabled || locked }"></button>'
    + '</div></div>';

  static STEP = '<div class="setup-wizard__step" res-style="cls"><span class="setup-wizard__step-number" res-prop="number"></span>'
    + '<span class="setup-wizard__step-label" res-prop="label"></span></div>';

  static PANEL = '<div class="setup-wizard__panel"><h2 class="setup-wizard__step-title" res-prop="title"></h2>'
    + '<p class="setup-wizard__step-desc" res-display="desc" res-prop="desc" res-html></p>'
    + '<div class="setup-wizard__card-grid" res-display="cards.length" res-prop="cards" res-use="wizardChoice"></div>'
    + '<div res-prop="sections" res-use="setupSection" res-use-by="kind"></div>'
    + '<div res-prop="pane" res-use="pane" res-use-by="kind"></div></div>';

  static STATUS = SetupWizardTemplates._status();

  static FEATURES = '<div><div class="setup-wizard__callout" res-display="!rows.length">No extensions discovered.</div>'
    + '<div class="setup-wizard__ext-list" res-prop="rows" res-use="setupExtRow"></div></div>';

  static EXT_ROW = '<div class="setup-wizard__ext-row"><div class="setup-wizard__ext-row-info">'
    + '<div class="setup-wizard__ext-row-name" res-prop="name"></div>'
    + '<div class="setup-wizard__ext-row-desc" res-prop="desc"></div>'
    + '<div class="setup-wizard__ext-row-meta" res-prop="meta"></div></div>'
    + '<label class="setup-wizard__toggle"><input type="checkbox" res-prop="on" res-onchange="res.act" res-attr="{ title: name }">'
    + '<span class="setup-wizard__toggle-slider"></span></label></div>';

  static WEBHOOK = '<div><div class="setup-wizard__field">'
    + '<label class="setup-wizard__label" for="setupWebhook">Webhook URL</label>'
    + '<input id="setupWebhook" type="url" class="setup-wizard__input" res-prop="url" res-oninput="res.act" '
    + 'placeholder="https://hooks.example.com/webhook/abc123" autocomplete="off" spellcheck="false">'
    + '<div class="setup-wizard__help">Slack, Discord, Zapier, n8n, or any HTTP endpoint that accepts JSON POST.</div>'
    + `${SetupWizardTemplates.STATUS}</div>`
    + '<div class="setup-wizard__actions setup-wizard__actions--flush">'
    + '<button class="setup-wizard__btn setup-wizard__btn--secondary" id="setupWebhookTest" type="button" res-prop="testLabel" '
    + 'res-onclick="res.press" res-attr="{ disabled: testing }"></button></div></div>';

  static REMOTE = '<div><div class="setup-wizard__field">'
    + '<label class="setup-wizard__label" for="setupLlmEndpoint">Endpoint</label>'
    + '<input id="setupLlmEndpoint" type="url" class="setup-wizard__input" res-prop="endpoint" res-oninput="res.act">'
    + '<div class="setup-wizard__help">Anthropic: <code>https://api.anthropic.com</code> · LM Studio: <code>http://localhost:1234</code>'
    + ' · Ollama: <code>http://localhost:11434</code></div></div>'
    + '<div class="setup-wizard__field"><label class="setup-wizard__label" for="setupLlmKey">API key</label>'
    + '<input id="setupLlmKey" type="password" class="setup-wizard__input setup-wizard__input--mono" res-prop="apiKey" '
    + 'res-oninput="res.act" autocomplete="off" spellcheck="false" placeholder="sk-ant-... / sk-...">'
    + '<div class="setup-wizard__help">Stored locally in your user database. For a local server with no auth, enter any placeholder string.</div></div>'
    + '<div class="setup-wizard__field"><div class="setup-wizard__field-row"><div class="setup-wizard__field-grow">'
    + '<label class="setup-wizard__label" for="setupLlmModel">Default model</label>'
    + '<select id="setupLlmModel" class="setup-wizard__select" res-prop="selectedModel" res-options="modelOptions" res-onchange="res.act"></select></div>'
    + '<button class="setup-wizard__btn setup-wizard__btn--secondary" id="setupLlmFetch" type="button" res-prop="fetchLabel" '
    + 'res-onclick="res.press" res-attr="{ disabled: fetching }"></button></div>'
    + `${SetupWizardTemplates.STATUS}</div></div>`;

  static SUMMARY = '<div><div class="setup-wizard__summary" res-prop="rows" res-use="setupSummaryRow"></div>'
    + '<label class="setup-wizard__summary-row setup-wizard__summary-row--toggle" for="setupAutoUpdate">'
    + '<input type="checkbox" id="setupAutoUpdate" res-prop="autoUpdate">'
    + '<span><span class="setup-wizard__summary-label">Check for updates automatically</span>'
    + '<span class="setup-wizard__summary-value setup-wizard__summary-note">When off, LumaBrowser never contacts the update '
    + 'server. You can still check manually from Settings → About.</span></span></label>'
    + '<div class="setup-wizard__callout">All of this can be changed later under <strong>Settings</strong>, and you can '
    + 're-run this wizard from <strong>Settings &gt; About</strong>.</div>'
    + `${SetupWizardTemplates._status('id="setupDoneStatus" ')}</div>`;

  static SUMMARY_ROW = '<div class="setup-wizard__summary-row"><span class="setup-wizard__summary-label" res-prop="label"></span>'
    + '<span class="setup-wizard__summary-value" res-prop="value"></span></div>';

  static TEMPLATES = {
    ...WizardTemplates.TEMPLATES,
    setupWizardStep: SetupWizardTemplates.STEP,
    setupWizardPanel: SetupWizardTemplates.PANEL,
    setupSection: '<div></div>',
    'setupSection:features': SetupWizardTemplates.FEATURES,
    'setupSection:webhook': SetupWizardTemplates.WEBHOOK,
    'setupSection:remote': SetupWizardTemplates.REMOTE,
    'setupSection:summary': SetupWizardTemplates.SUMMARY,
    setupExtRow: SetupWizardTemplates.EXT_ROW,
    setupSummaryRow: SetupWizardTemplates.SUMMARY_ROW,
  };

  static HANDLERS = {
    ...WizardTemplates.HANDLERS,
    press: (entry, event) => { if (entry && entry.onPress) entry.onPress(entry, event); },
  };

  static _status(attributes = '') {
    return `<div ${attributes}class="setup-wizard__status" res-prop="statusText" `
      + 'res-style="statusTone ? \'setup-wizard__status--\' + statusTone : \'\'"></div>';
  }
}
