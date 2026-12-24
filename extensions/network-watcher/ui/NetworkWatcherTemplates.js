import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class NetworkWatcherTemplates {
  static SETTINGS_HTML = `
    <div class="luma-statgrid ext-stat-grid watcher-stats">
      <div class="luma-stat stat-item">
        <span class="luma-stat-value stat-value" id="ext-nw-totalWatchers" res="totalWatchers"></span>
        <span class="luma-stat-label stat-label">Watchers</span>
      </div>
      <div class="luma-stat stat-item">
        <span class="luma-stat-value stat-value" id="ext-nw-enabledWatchers" res="enabledWatchers"></span>
        <span class="luma-stat-label stat-label">Active</span>
      </div>
      <div class="luma-stat stat-item">
        <span class="luma-stat-value stat-value" id="ext-nw-totalTriggers" res="totalTriggers"></span>
        <span class="luma-stat-label stat-label">Captures</span>
      </div>
    </div>

    <div class="watcher-form ext-panel">
      <h4 class="luma-section-label">Add a watcher</h4>
      <div class="ext-form-grid form-grid">
        <div class="luma-field ext-form-grid-full form-grid-full">
          <label class="luma-field-label">URL pattern to watch</label>
          <input type="text" class="luma-field-input" id="ext-nw-urlPattern" res="urlPattern" placeholder="*example.com/api/data*">
          <div class="luma-field-help">Use * as a wildcard, for example *example.com/download*</div>
        </div>
        <div class="luma-field ext-form-grid-full form-grid-full">
          <label class="luma-field-label">Send captured response to</label>
          <input type="text" class="luma-field-input" id="ext-nw-sendTo" res="sendTo" placeholder="https://mywebsite.com/webhooks/forwarded">
        </div>
        <div class="luma-field ext-form-grid-full form-grid-full">
          <label class="luma-field-label">Note (optional)</label>
          <input type="text" class="luma-field-input" id="ext-nw-note" res="note" placeholder="e.g. Orders feed from example.com">
        </div>
        <div class="luma-field">
          <label class="luma-field-label">HTTP method</label>
          <select class="luma-field-select" id="ext-nw-method" res="method">
            <option value="*">All methods</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
        </div>
        <div class="luma-field">
          <label class="luma-field-label">Capture</label>
          <div class="ext-checkbox-group checkbox-group">
            <label class="luma-check checkbox-label">
              <input type="checkbox" id="ext-nw-captureHeaders" res="captureHeaders"> Headers
            </label>
            <label class="luma-check checkbox-label">
              <input type="checkbox" id="ext-nw-captureBody" res="captureBody"> Body
            </label>
          </div>
        </div>
      </div>
      <div class="luma-form-err" id="ext-nw-formErr" res="formError" res-display="formError"></div>
      <div class="luma-form-actions ext-form-buttons--start ext-mt-12">
        ${UiParts.button({ label: 'Add watcher', on: 'addWatcher', tone: 'primary', id: 'ext-nw-addBtn' })}
        ${UiParts.button({ labelVar: 'testLabel', on: 'testWatcher', id: 'ext-nw-testBtn', attrs: 'disabled: testing' })}
        <span class="luma-field-help" id="ext-nw-testResult" res="testResult" res-attr="{ style: testStyle }"></span>
      </div>
    </div>

    <h4 class="luma-section-label ext-mt-16">Watchers</h4>
    <div class="luma-list watcher-list" id="ext-nw-watcherList" res="watchers" res-use="nwWatcher" res-empty="nwEmpty" res-container></div>

    <details class="ext-details">
      <summary>Forwarded webhook payload format</summary>
      <pre>{
  "watcherId": "watcher_123...",
  "note": "My Watcher",
  "timestamp": "2026-03-24T12:00:00.000Z",
  "request": {
    "url": "https://api.example.com/data",
    "method": "POST",
    "headers": { "Content-Type": "application/json" }
  },
  "response": {
    "status": 200,
    "statusText": "OK",
    "mimeType": "application/json",
    "headers": { "Content-Type": "application/json" },
    "body": "{\\"data\\": ...}",
    "base64Encoded": false
  }
}</pre>
    </details>
    <details class="ext-details ext-mt-8">
      <summary>REST API: read the last captured response</summary>
      <pre>GET /api/watchers/{watcherId}/last-response

Response:
{
  "success": true,
  "watcherId": "watcher_123...",
  "lastCapturedResponse": {
    "watcherId": "watcher_123...",
    "timestamp": "2026-03-24T12:00:00.000Z",
    "request": { "url": "...", "method": "POST" },
    "response": { "status": 200, "body": "..." }
  }
}</pre>
    </details>
  `;

  static WATCHER = `
    <div class="luma-card watcher-item" res-attr="{ 'data-watcher-id': id }">
      <div class="luma-card-main watcher-info">
        <div class="luma-card-name watcher-pattern">
          <span class="luma-dot" res-style="enabled ? 'ok' : ''" res-attr="{ title: enabled ? 'Active' : 'Paused' }"></span>
          <span res-prop="urlPattern"></span>
          <span class="luma-badge muted" res-display="!enabled">Paused</span>
        </div>
        <div class="luma-card-desc watcher-note" res-display="note" res-prop="note"></div>
        <div class="luma-card-desc watcher-details">
          <span res-prop="methodText"></span>
          <span class="watcher-sep"></span>
          <span res-prop="sendToText" res-attr="{ title: sendTo }"></span>
          <span class="watcher-sep"></span>
          <span res-prop="capturesText"></span>
        </div>
      </div>
      <div class="luma-card-actions">
        <label class="luma-switch" res-attr="{ title: enabled ? 'Pause watcher' : 'Resume watcher' }">
          <input type="checkbox" class="nw-toggle" res-attr="{ 'data-watcher-id': id, checked: enabled }" res-onchange="res.toggleWatcher">
          <span class="luma-switch-track"></span>
        </label>
        ${UiParts.button({
          label: 'Delete', on: 'deleteWatcher', tone: 'danger', small: true, cls: 'nw-delete',
          attrs: '\'data-watcher-id\': id',
        })}
      </div>
    </div>`;

  static EMPTY = '<div class="luma-empty">No watchers yet. Add a URL pattern above to capture matching responses and forward them.</div>';

  static TEMPLATES = { nwWatcher: NetworkWatcherTemplates.WATCHER, nwEmpty: NetworkWatcherTemplates.EMPTY };
}
