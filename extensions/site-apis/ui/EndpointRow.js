import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import Clipboard from '../../../core/llm-server/ui/js/dom/Clipboard.js';
import StatusText from './StatusText.js';
import RunList from './RunList.js';

export default class EndpointRow {
  static COPY_RESET_MS = 1500;

  static LLM_TITLE = 'A step rewrites the result with a model, so the output may vary between calls.';

  static ROW = '<div class="sapi-endpoint" res-attr="{ \'data-endpoint-id\': id }">'
    + '<div class="sapi-endpoint-head">'
    + '<span class="sapi-endpoint-name" res-prop="name"></span>'
    + UiParts.badge('pillLabel', 'pillTone')
    + `<span class="luma-badge warn" title="${EndpointRow.LLM_TITLE}" res-display="usesLlm">uses LLM</span>`
    + '<button type="button" class="sapi-tool" title="Copy the tool name" res-display="toolName" res-prop="toolLabel" res-onclick="res.copyTool"></button>'
    + '</div>'
    + '<div class="sapi-meta" res-display="description" res-prop="description"></div>'
    + '<div class="sapi-meta" res-prop="metaText"></div>'
    + '<div class="sapi-actions">'
    + UiParts.button({ label: 'Run', on: 'toggleRun', small: true, cls: 'sapi-run-btn' })
    + UiParts.button({ label: 'Runs', on: 'toggleRuns', small: true, cls: 'sapi-runs-btn' })
    + UiParts.button({ label: 'Delete', on: 'deleteEndpoint', small: true, tone: 'danger', cls: 'sapi-delete-endpoint-btn' })
    + '</div>'
    + '<div class="sapi-detail" res-display="detail">'
    + '<div class="sapi-run-slot" res-display="detail === \'run\'"></div>'
    + '<div res-display="detail === \'runs\'">'
    + '<div class="luma-error" res-display="runsState === \'error\'">Could not load runs.</div>'
    + '<div class="luma-empty luma-empty--plain" res-display="runsState === \'shown\' && !runs.length">No runs yet. Click Run to try it now.</div>'
    + '<div class="sapi-runs" res-display="runs.length" res-prop="runs" res-use="sapiRun"></div>'
    + '</div>'
    + '</div>'
    + '</div>';

  static TEMPLATES = { sapiEndpoint: EndpointRow.ROW, ...RunList.TEMPLATES };

  constructor({ invoke, reload }) {
    this._invoke = invoke;
    this._reload = reload;
  }

  static row(site, endpoint, detail) {
    const pill = StatusText.endpointPill(endpoint.status);
    return {
      key: endpoint.id,
      id: endpoint.id,
      siteId: site.id,
      name: endpoint.name || '',
      pillLabel: pill.label,
      pillTone: pill.cls,
      usesLlm: !!endpoint.usesLlm,
      toolName: endpoint.toolName || '',
      toolLabel: endpoint.toolName || '',
      description: endpoint.description || '',
      metaText: `Params: ${StatusText.params(endpoint.params)}. Last run: ${StatusText.lastRun(endpoint.lastRun)}.`,
      detail: detail || null,
      runsState: '',
      runs: [],
    };
  }

  async copyTool(row) {
    const ok = await EndpointRow._copy(row.toolName);
    row.toolLabel = ok ? 'Copied' : 'Copy failed';
    setTimeout(() => { row.toolLabel = row.toolName; }, EndpointRow.COPY_RESET_MS);
  }

  async remove(row) {
    const ok = await Dialogs.confirm(`Delete endpoint "${row.name}" and its run history?`, { okLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      const result = await this._invoke('deleteEndpoint', row.id);
      if (result && result.success === false) await Dialogs.alert(`Could not delete the endpoint: ${result.error || 'unknown error'}`);
    } catch (err) {
      console.error('site-apis: delete endpoint failed:', err);
    }
    await this._reload();
  }

  static _copy(text) {
    if (window.electronAPI && window.electronAPI.copyToClipboard) return Promise.resolve(window.electronAPI.copyToClipboard(text)).then(() => true, () => false);
    return Clipboard.copyText(text);
  }
}
