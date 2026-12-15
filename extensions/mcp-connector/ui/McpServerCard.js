import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class McpServerCard {
  static STATUS_LABEL = {
    connected: 'Connected', connecting: 'Connecting…', error: 'Error', disabled: 'Disabled', idle: 'Not connected',
  };

  static STATUS_BADGE = { connected: 'ok', connecting: 'warn', error: 'bad', disabled: 'muted', idle: 'muted' };

  static TEMPLATE = '<div class="luma-card">'
    + '<div class="luma-card-main">'
    + '<div class="luma-card-top"><span class="luma-card-name" res-prop="name"></span>'
    + UiParts.badge('statusLabel', 'statusTone')
    + '<span class="mcpc-chips" res-prop="chips" res-use="chip"></span></div>'
    + '<div class="mcpc-target" res-prop="target"></div>'
    + '<div class="mcpc-err-line" res-prop="error" res-display="error"></div>'
    + '<div class="mcpc-tools" res-prop="tools" res-use="mcpTool" res-display="tools.length > 0"></div>'
    + '<div class="luma-muted" res-display="noTools">No tools exposed.</div>'
    + '</div>'
    + '<div class="luma-card-actions luma-card-actions--stack">'
    + UiParts.button({ labelProp: 'toggleLabel', on: 'toggle' })
    + UiParts.button({ label: 'Reconnect', on: 'reconnect', attrs: 'disabled: !enabled' })
    + UiParts.button({ label: 'Edit', on: 'edit' })
    + UiParts.button({ label: 'Remove', on: 'remove', tone: 'danger' })
    + '</div></div>';

  static TOOL = '<span class="mcpc-tool" res-prop="name" res-attr="{ title: description }"></span>';

  static TEMPLATES = { mcpServer: McpServerCard.TEMPLATE, mcpTool: McpServerCard.TOOL };

  static row(server) {
    const tools = server.tools || [];
    const connected = server.status === 'connected';
    return {
      key: server.id,
      id: server.id,
      server,
      name: server.name,
      enabled: server.enabled === true,
      toggleLabel: server.enabled ? 'Disable' : 'Enable',
      statusLabel: McpServerCard.STATUS_LABEL[server.status] || server.status,
      statusTone: McpServerCard.STATUS_BADGE[server.status] || 'muted',
      chips: connected ? [server.transport, tools.length + ' tool(s)'] : [server.transport],
      target: McpServerCard.target(server) || '',
      error: server.error || '',
      tools: tools.map((tool) => ({ key: tool.name, name: tool.name, description: tool.description || '' })),
      noTools: connected && !tools.length,
    };
  }

  static target(server) {
    return server.transport === 'stdio' ? (server.command + (server.args && server.args.length ? ' ' + server.args.join(' ') : '')) : server.url;
  }
}
