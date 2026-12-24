import AutomationServerSettingsTab from '../../ui-kit/ui/AutomationServerSettingsTab.js';

export default class SeleniumSettingsTab extends AutomationServerSettingsTab {
  static EXTENSION_ID = 'selenium-driver';
  static LABEL = 'Selenium Driver';
  static SERVER_NOUN = 'WebDriver';
  static ID_PREFIX = 'ext-sd';
  static DEFAULT_PORT = 9515;

  static SETTINGS_HTML = AutomationServerSettingsTab.markup({
    ids: SeleniumSettingsTab.ID_PREFIX,
    defaultPort: SeleniumSettingsTab.DEFAULT_PORT,
    hostHelp: `Bind address. Use 127.0.0.1 for local only, or 0.0.0.0 to expose on the network. Restart the server to apply.
      Any address other than 127.0.0.1 needs an API key from Settings &gt; API &amp; MCP: put it in the URL as
      <code>http://luma:&lt;key&gt;@host:port</code> (sent as Basic auth), or send
      <code>Authorization: Bearer &lt;key&gt;</code> or <code>X-Api-Key</code>.`,
    portHelp: 'Default 9515 (ChromeDriver convention).',
    moreFields: AutomationServerSettingsTab.field({
      id: `${SeleniumSettingsTab.ID_PREFIX}-prefix`, name: 'prefix', label: 'URL prefix (optional)',
      help: 'Leave blank for root. Set to /wd/hub for Selenium Grid clients.',
    }),
    fallbackHelp: `When a Selenium client opts in via the <code>lumabyte:llmFallback</code> capability,
      failed CSS/XPath selectors can be re-resolved by an LLM. These are the defaults
      applied when the capability is set to <code>true</code> without details.`,
    checks: {
      enabled: 'Enable fallback by default (sessions without the capability still opt in)',
      find: 'Retry Find Element via LLM when the original selector matches nothing',
      click: 'Retry Click via LLM when the original click is intercepted',
    },
  });

  _endpointText(status) {
    return `http://${status.host}:${status.port}${status.prefix || ''}, ${status.sessions.length} active session(s)`;
  }

  _moreValues(settings) {
    return { prefix: settings.prefix || '' };
  }

  _morePatch(state) {
    return { prefix: state.prefix || '' };
  }
}
