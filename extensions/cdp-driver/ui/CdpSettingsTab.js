import AutomationServerSettingsTab from '../../ui-kit/ui/AutomationServerSettingsTab.js';

export default class CdpSettingsTab extends AutomationServerSettingsTab {
  static EXTENSION_ID = 'cdp-driver';
  static LABEL = 'CDP Driver';
  static SERVER_NOUN = 'CDP server';
  static ID_PREFIX = 'ext-cdp';
  static DEFAULT_PORT = 9222;

  static SETTINGS_HTML = AutomationServerSettingsTab.markup({
    ids: CdpSettingsTab.ID_PREFIX,
    defaultPort: CdpSettingsTab.DEFAULT_PORT,
    clients: `Any CDP client can connect once the server is running:
      <ul style="margin: 6px 0 0 20px;">
        <li><strong>Puppeteer:</strong> <code>puppeteer.connect({ browserURL: 'http://host:port' })</code></li>
        <li><strong>Playwright:</strong> <code>chromium.connectOverCDP('http://host:port')</code></li>
        <li><strong>chrome-remote-interface:</strong> <code>CDP({ host, port })</code></li>
        <li><strong>Playwright MCP:</strong> <code>--cdp-endpoint http://host:port</code></li>
      </ul>`,
    hostHelp: `Bind address. Use 127.0.0.1 for local only, or 0.0.0.0 to expose on the network. Restart the server to apply.
      Any address other than 127.0.0.1 needs an API key from Settings &gt; API &amp; MCP: clients send it as
      <code>Authorization: Bearer &lt;key&gt;</code> or <code>X-Api-Key</code>, or add <code>?token=&lt;key&gt;</code>
      to the URL (for example <code>http://host:port?token=&lt;key&gt;</code>); the WebSocket URLs that discovery
      returns then carry the same token.`,
    portHelp: 'Default 9222 (Chrome DevTools convention).',
    fallbackHelp: `When a CDP client opts in (via <code>Lumabyte.configureFallback</code>
      or <code>lumabyte:description</code> params), failed selectors can be
      re-resolved by an LLM. These are the defaults applied when the client
      enables fallback without specifying details.`,
    checks: {
      enabled: 'Enable fallback by default',
      find: 'Retry DOM.querySelector via LLM when the original selector matches nothing',
      click: 'Retry Input.dispatchMouseEvent via LLM when the click is intercepted',
    },
  });

  _endpointText(status) {
    return `http://${status.host}:${status.port}, ${status.sessions.length} session(s), ${status.targets.length} target(s)`;
  }
}
