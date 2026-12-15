import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import KeyValueLines from './KeyValueLines.js';

export default class McpServerForm {
  static BLANK = { name: '', transport: 'stdio', enabled: true, command: '', args: [], env: {}, cwd: '', url: '', headers: {} };

  static TEMPLATE = '<form class="luma-form" res="form" res-display="formOpen" res-onsubmit="res.save">'
    + '<h3 class="luma-form-title" res-prop="title"></h3>'
    + '<label class="luma-field"><span>Name</span>'
    + '<input name="name" type="text" res-prop="name" placeholder="Filesystem" /></label>'
    + '<label class="luma-field"><span>Transport</span>'
    + '<select name="transport" res-prop="transport">'
    + '<option value="stdio">stdio (local command)</option>'
    + '<option value="http">Streamable HTTP</option>'
    + '<option value="sse">SSE (legacy HTTP)</option>'
    + '</select></label>'
    + '<div class="mcpc-transport-fields" res-display="form.transport === \'stdio\'">'
    + '<label class="luma-field"><span>Command</span>'
    + '<input name="command" type="text" res-prop="command" placeholder="npx" /></label>'
    + '<label class="luma-field"><span>Arguments <small>(space-separated, quotes ok)</small></span>'
    + '<input name="args" type="text" res-prop="args" placeholder="-y @modelcontextprotocol/server-filesystem /data" /></label>'
    + '<label class="luma-field"><span>Working dir <small>(optional)</small></span>'
    + '<input name="cwd" type="text" res-prop="cwd" placeholder="" /></label>'
    + '<label class="luma-field"><span>Environment <small>(KEY=value per line)</small></span>'
    + '<textarea name="env" rows="3" res-prop="env" placeholder="API_KEY=sk-..."></textarea></label>'
    + '</div>'
    + '<div class="mcpc-transport-fields" res-display="form.transport !== \'stdio\'">'
    + '<label class="luma-field"><span>URL</span>'
    + '<input name="url" type="text" res-prop="url" placeholder="https://example.com/mcp" /></label>'
    + '<label class="luma-field"><span>Headers <small>(KEY=value per line, for example Authorization=Bearer ...)</small></span>'
    + '<textarea name="headers" rows="3" res-prop="headers" placeholder="Authorization=Bearer ..."></textarea></label>'
    + '</div>'
    + '<label class="luma-check"><input name="enabled" type="checkbox" res-prop="enabled"> Enabled (connect now)</label>'
    + '<div class="luma-form-err" res-prop="error"></div>'
    + '<div class="luma-form-actions">'
    + UiParts.button({ label: 'Cancel', on: 'cancel' })
    + '<button type="submit" class="luma-btn primary" res-prop="saveLabel" res-attr="{ disabled: form.saving }"></button>'
    + '</div></form>';

  static draft(server) {
    const current = server || McpServerForm.BLANK;
    const editing = !!(server && server.id);
    return {
      id: editing ? server.id : null,
      title: editing ? 'Edit server' : 'Add MCP server',
      name: current.name || '',
      transport: current.transport || 'stdio',
      enabled: current.enabled !== false,
      command: current.command || '',
      args: (current.args || []).join(' '),
      cwd: current.cwd || '',
      env: KeyValueLines.format(current.env),
      url: current.url || '',
      headers: KeyValueLines.format(current.headers),
      error: '',
      saving: false,
      saveLabel: McpServerForm.saveLabel(server),
    };
  }

  static collect(draft) {
    const name = String(draft.name || '').trim();
    if (!name) return { error: 'Name is required.' };
    const patch = { name, transport: draft.transport, enabled: draft.enabled === true };
    return patch.transport === 'stdio' ? McpServerForm._stdio(patch, draft) : McpServerForm._http(patch, draft);
  }

  static saveLabel(server) {
    return server && server.id ? 'Save' : 'Add server';
  }

  static _stdio(patch, draft) {
    patch.command = String(draft.command || '').trim();
    patch.args = String(draft.args || '');
    patch.env = KeyValueLines.parse(draft.env);
    patch.cwd = String(draft.cwd || '').trim();
    return patch.command ? { patch } : { error: 'A command is required for a stdio server.' };
  }

  static _http(patch, draft) {
    patch.url = String(draft.url || '').trim();
    patch.headers = KeyValueLines.parse(draft.headers);
    return patch.url ? { patch } : { error: 'A URL is required.' };
  }
}
