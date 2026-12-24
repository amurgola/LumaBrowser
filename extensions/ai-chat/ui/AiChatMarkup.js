import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class AiChatMarkup {
  static INPUT_PLACEHOLDER = "Ask the AI to do something... (e.g., 'find the cheapest price for Calculus on this page')";
  static NO_MODEL_PLACEHOLDER = 'Set up a model in the LLM tab to start chatting';
  static NO_MODEL_TEXT = 'No model is configured yet. Pick a local model or add a provider in the LLM tab, then come back here.';

  static SETTINGS_HTML = `
    <div class="luma-field">
      <label class="luma-field-label">System Prompt</label>
      <textarea class="luma-field-input luma-field-textarea" id="ext-ac-systemPrompt" rows="4" placeholder="You are a helpful browser automation assistant..." res="systemPrompt" res-onchange="res.savePreferences"></textarea>
      <div class="luma-field-help">Custom instructions prepended to every conversation. Leave blank for default behavior.</div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label">Navigator Model</label>
      <select class="luma-field-select" id="ext-ac-modelSelect" res="slotRef" res-options="slotOptions" res-onchange="res.saveModelSlot"></select>
      <div class="luma-field-help">Select which LLM model drives the AI chat. This model navigates the browser, clicks elements, and reads pages.</div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label">Conversations</label>
      <div class="ext-form-actions-inline">
        ${UiParts.button({ label: 'Export All', on: 'exportAll', id: 'ext-ac-exportBtn' })}
      </div>
      <div class="luma-field-help">Export your chat conversations as JSON. Conversations are shared with the LLM tab; delete individual ones from either chat surface.</div>
    </div>
  `;

  static CHAT_PANEL_HTML = `
    <div class="ai-chat-panel" id="aiChatPanel" res-style="open ? 'active' : ''">
      <div class="resize-handle resize-handle--row" data-resize="ai-chat" aria-hidden="true"></div>
      <div class="ai-chat-header">
        <div class="ai-chat-header-left">
          <h4>AI Assistant</h4>
          <select class="ai-chat-model" id="aiChatModel" title="Model for this chat" aria-label="Model for this chat" res="pickedModel" res-options="modelOptions" res-attr="{ disabled: !modelsListed }" res-onchange="res.pickModel"></select>
          <span class="ai-chat-tools-wrap">
            <button type="button" class="luma-btn" id="aiChatTools" title="Tools for this chat" aria-label="Tools for this chat" aria-haspopup="true" res-style="toolsOpen ? 'is-open' : ''" res-onclick="res.toggleTools">Tools</button>
            <div class="ai-chat-tools-pop" id="aiChatToolsPop" role="group" aria-label="Tools for this chat" res-style="toolsOpen ? 'open' : ''" res="toolEntries" res-use="aiToolEntry" res-use-by="kind" res-container></div>
          </span>
          <span class="ai-chat-context" id="aiChatContext" hidden></span>
          <span class="ai-chat-status" id="aiChatStatus" res="statusText"></span>
        </div>
        <div class="ai-chat-header-actions">
          <button class="ai-chat-new" id="aiChatNewConversation" title="Start a new conversation" res-onclick="res.newConversation">New</button>
          <button class="ai-chat-clear" id="aiChatClear" title="Delete current conversation" res-onclick="res.deleteConversation">Delete</button>
          <button class="ai-chat-close" id="aiChatClose" res-onclick="res.close"><svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true"><path d="M3.5 3.5l7 7m0-7l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg></button>
        </div>
      </div>
      <div class="ai-chat-content">
        <aside class="ai-chat-history" aria-label="Conversation history">
          <div class="ai-history-title-row">Conversations</div>
          <div class="ai-history-list" id="aiChatHistoryList" res="conversations" res-use="aiHistoryItem" res-empty="aiHistoryEmpty" res-container></div>
        </aside>
        <section class="ai-chat-thread">
          <div class="ai-chat-messages" id="aiChatMessages">
            <div class="ai-lite-notice" res-display="!configured">
              <span>${AiChatMarkup.NO_MODEL_TEXT}</span>
              ${UiParts.button({ label: 'Open LLM setup', on: 'openSetup', tone: 'primary' })}
            </div>
            <div class="ai-lite-contents" res="rows" res-use="aiRow" res-use-by="kind" res-container></div>
          </div>
        </section>
      </div>
      <div class="ai-lite-jobs" id="aiChatJobs" role="status" res="jobsText" res-attr="{ hidden: !jobsText }"></div>
      <div class="ai-chat-input-area">
        <input type="text" class="ai-chat-input" id="aiChatInput" res="draft" res-attr="{ disabled: running || !configured, placeholder: configured ? placeholder : noModelPlaceholder }" res-onkeydown="res.inputKey">
        <button class="ai-chat-send" id="aiChatSend" res-display="!running" res-attr="{ disabled: !configured }" res-onclick="res.send">Send</button>
        <button class="ai-chat-stop" id="aiChatStop" res-style="running ? 'active' : ''" res-onclick="res.stop">Stop</button>
      </div>
    </div>
  `;

  static CHAT_MODALS_HTML = `
    <div class="ai-chat-confirm-modal" id="aiChatConfirmModal" role="dialog" aria-modal="true" aria-labelledby="aiChatConfirmTitle" res-style="open ? 'active' : ''">
      <div class="ai-chat-confirm-content">
        <div class="ai-chat-confirm-title" id="aiChatConfirmTitle">Confirm action</div>
        <div class="ai-chat-confirm-message" id="aiChatConfirmMessage" res="message"></div>
        <div class="ai-chat-confirm-actions">
          <button class="ai-chat-confirm-btn" id="aiChatConfirmCancelBtn" res-onclick="res.cancel">Cancel</button>
          <button class="ai-chat-confirm-btn danger" id="aiChatConfirmOkBtn" res-onclick="res.confirm">Delete</button>
        </div>
      </div>
    </div>
  `;
}
