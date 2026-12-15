import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class ToolListView {
  static STATUS_CHIP = '<span class="luma-chip" res-prop="status" res-style="statusClass"></span>';

  static MARKUP = '<div class="luma-head"><div>'
    + '<div class="luma-title">My Tools</div>'
    + '<div class="luma-sub">Tools the AI built for you. Ask in chat to create a new one; '
    + 'published tools are enabled right away; the chat gear panel toggles them per chat.</div></div>'
    + '<div class="tf-head-actions">' + UiParts.button({ label: 'Import tool…', on: 'importTool' }) + '</div></div>'
    + '<div class="luma-callout warn" res-display="!encryptionAvailable">Secure key storage is unavailable on this system, '
    + 'so secret values are stored unencrypted. Avoid high-value credentials.</div>'
    + '<div res="listNotices" res-use="notice"></div>'
    + '<div class="luma-empty" res-display="tools.length === 0">No tools yet. In a chat, ask the AI to build one, for example: '
    + '"make a tool that looks up a GitHub repo\'s star count".</div>'
    + '<div class="luma-list" res="tools" res-use="toolCard" res-display="tools.length > 0" res-container></div>';

  static CARD = '<div class="luma-card luma-card--center"><div class="luma-card-main">'
    + '<div class="luma-card-name"><span res-prop="label"></span> ' + ToolListView.STATUS_CHIP + '</div>'
    + '<div class="luma-card-desc" res-prop="description" res-display="description"></div>'
    + '<div class="tf-card-meta"><span class="luma-chip" res-prop="netText"></span>'
    + '<span class="luma-chip tf-warn" res-display="needsConfig">needs config</span></div>'
    + '</div><div class="luma-card-actions">'
    + UiParts.button({ label: 'Edit', on: 'edit' })
    + UiParts.button({ label: 'Export', on: 'exportTool' })
    + UiParts.button({ label: 'Delete', on: 'deleteTool', tone: 'danger' })
    + '</div></div>';

  static TEMPLATES = { toolCard: ToolListView.CARD };

  static row(tool) {
    const hosts = (tool.allowedHosts && tool.allowedHosts.length) ? tool.allowedHosts.join(', ') : 'no network';
    return {
      key: tool.name,
      name: tool.name,
      label: tool.label || tool.name,
      ...ToolListView.status(tool.status),
      description: tool.description || '',
      netText: 'net: ' + hosts,
      needsConfig: !!(tool.config && tool.config.missingRequired && tool.config.missingRequired.length),
    };
  }

  static status(status) {
    return { status: String(status || ''), statusClass: 'tf-status-' + String(status || '') };
  }
}
