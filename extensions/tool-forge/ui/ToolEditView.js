import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import ToolListView from './ToolListView.js';
import ToolSlotEditor from './ToolSlotEditor.js';

export default class ToolEditView {
  static EMPTY_SCHEMA = { type: 'object', properties: {} };
  static PUBLISH_BLOCKED = 'Run a passing Test on the current code first.';
  static TEST_ARGS_HINT = 'Test args as JSON, e.g. { "card_name": "Black Lotus" }';

  static TEMPLATE = '<div class="tf-edit">'
    + '<div class="luma-head tf-edit-head">'
    + UiParts.button({ label: '← My Tools', on: 'back', tone: 'link' })
    + '<div class="tf-edit-title"><span res-prop="name"></span> ' + ToolListView.STATUS_CHIP + '</div></div>'
    + '<div res-prop="notices" res-use="notice"></div>'
    + '<section class="tf-section" res-display="settings.length > 0"><div class="luma-section-label">Settings</div>'
    + '<div class="tf-settings"><div class="tf-setting-fields" res-prop="settings" res-use="tfSetting"></div>'
    + UiParts.button({ label: 'Save settings', on: 'saveSettings' }) + '</div></section>'
    + '<section class="tf-section"><div class="luma-section-label">Code</div>'
    + '<div class="tf-hint">async function run(args, ctx): use ctx.fetch, ctx.luma, and ctx.config. Type "ctx." for suggestions.</div>'
    + '<div class="tf-code-editor" data-tf-editor res-display="!editorFailed"></div>'
    + '<div class="luma-error" data-tf-editor-failed res-display="editorFailed">Code editor unavailable.</div></section>'
    + '<details class="tf-section tf-definition"><summary>Definition (name, description, hosts, inputs, config slots)</summary>'
    + ToolEditView._field('Label', '<input class="luma-input" name="tf-label" res-prop="label">')
    + ToolEditView._field('Description', '<textarea class="luma-input tf-textarea" name="tf-description" res-prop="description"></textarea>')
    + ToolEditView._field('Allowed hosts (comma-separated)', '<input class="luma-input" name="tf-hosts" res-prop="hosts">')
    + ToolSlotEditor.MARKUP
    + ToolEditView._field('Input schema (JSON)', '<textarea class="luma-input tf-textarea" name="tf-schema" res-prop="schema"></textarea>')
    + '</details>'
    + '<section class="tf-section tf-actionbar">'
    + `<textarea class="luma-input tf-testargs" name="tf-testargs" res-prop="testArgs" placeholder='${ToolEditView.TEST_ARGS_HINT}'></textarea>`
    + '<div class="tf-actionbar-btns">'
    + UiParts.button({ label: 'Test', on: 'test' })
    + UiParts.button({ label: 'Save draft', on: 'save' })
    + UiParts.button({ label: 'Publish', on: 'publish', tone: 'primary', attrs: 'disabled: !canPublish, title: canPublish ? null : publishBlocked' })
    + '</div></section></div>';

  static SETTING = '<label class="luma-field">'
    + '<span><span res-prop="labelText"></span> <span class="tf-hint" res-display="secret">(secret)</span></span>'
    + '<span res-display="description"><small res-prop="description"></small></span>'
    + '<input class="luma-input" res-prop="value" res-attr="{ type: secret ? \'password\' : \'text\', placeholder: placeholder, \'data-slot\': slotKey }">'
    + '</label>';

  static TEMPLATES = { toolEdit: ToolEditView.TEMPLATE, tfSetting: ToolEditView.SETTING, ...ToolSlotEditor.TEMPLATES };

  static row(tool, canPublish) {
    return {
      key: 'edit:' + tool.name,
      name: tool.name,
      ...ToolListView.status(tool.status),
      notices: [],
      settings: (tool.configSlots || []).map((slot) => ToolEditView._setting(slot, ToolEditView._slotStatus(tool, slot))),
      label: tool.label || '',
      description: tool.description || '',
      hosts: (tool.allowedHosts || []).join(', '),
      slots: ToolSlotEditor.rows(tool.configSlots),
      schema: JSON.stringify(tool.inputSchema || ToolEditView.EMPTY_SCHEMA, null, 2),
      testArgs: '',
      editorFailed: false,
      canPublish: !!canPublish,
      publishBlocked: ToolEditView.PUBLISH_BLOCKED,
    };
  }

  static collectPatch(row, code) {
    const schemaText = String(row.schema || '').trim();
    let inputSchema;
    try {
      inputSchema = schemaText ? JSON.parse(schemaText) : { ...ToolEditView.EMPTY_SCHEMA, properties: {} };
    } catch (e) {
      throw new Error('Input schema is not valid JSON: ' + e.message);
    }
    return {
      label: String(row.label || '').trim(),
      description: String(row.description || '').trim(),
      allowedHosts: String(row.hosts || '').split(',').map((host) => host.trim()).filter(Boolean),
      inputSchema,
      configSlots: ToolSlotEditor.slots(row.slots),
      code,
    };
  }

  static collectSettings(row) {
    const values = {};
    for (const setting of row.settings) {
      if (setting.value !== '') values[setting.slotKey] = setting.value;
    }
    return values;
  }

  static refreshSettings(row, tool) {
    for (const setting of row.settings) {
      const slot = (tool.configSlots || []).find((candidate) => candidate.key === setting.slotKey) || { key: setting.slotKey };
      setting.placeholder = ToolEditView._placeholder(slot, ToolEditView._slotStatus(tool, slot));
      setting.value = '';
    }
  }

  static _setting(slot, status) {
    return {
      key: slot.key,
      slotKey: slot.key,
      labelText: (slot.label || slot.key) + (slot.required ? ' *' : ''),
      secret: !!slot.secret,
      description: slot.description || '',
      placeholder: ToolEditView._placeholder(slot, status),
      value: '',
    };
  }

  static _slotStatus(tool, slot) {
    return ((tool.config && tool.config.slots) || []).find((entry) => entry.key === slot.key) || {};
  }

  static _placeholder(slot, status) {
    if (!status.configured) return 'Not set';
    return slot.secret ? '•••••••• (set)' : '(set)';
  }

  static _field(labelText, controlHtml) {
    return `<label class="luma-field"><span>${labelText}</span>${controlHtml}</label>`;
  }
}
