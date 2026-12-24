import HarnessText from './HarnessText.js';
import DurationText from '../../../core/llm-server/ui/js/format/DurationText.js';

export default class RunDetailView {
  static MARKUP = '<div res-display="assertions.length"><strong>Assertions:</strong></div>'
    + '<div res-prop="assertions" res-use="thAssertion"></div>'
    + '<div class="th-tool-timeline" res-display="toolCalls.length"><strong>Tool Calls:</strong></div>'
    + '<div res-prop="toolCalls" res-use="thToolCall"></div>'
    + '<div class="th-notes-section" res-display="notes.length"><strong>Notes (Manual Review):</strong></div>'
    + '<div res-prop="notes" res-use="thNote"></div>'
    + '<div class="th-detail-block" res-display="finalResponse"><strong>Final Response:</strong></div>'
    + '<pre res-display="finalResponse" res-prop="finalResponse"></pre>'
    + '<details class="th-conversation-details" res-display="messages.length">'
    + '<summary><strong>Conversation Log</strong><span res-prop="messageCountText"></span></summary>'
    + '<div res-prop="messages" res-use="thMessage"></div></details>'
    + '<div class="th-run-error" res-display="error"><strong>Error:</strong> <span res-prop="error"></span></div>';

  static ASSERTION = '<div class="th-assertion">'
    + '<span class="th-assertion-badge" res-prop="badge" res-style="passed ? \'pass\' : \'fail\'"></span>'
    + '<span res-prop="name"></span>'
    + '<span class="th-assertion-detail" res-display="detail" res-prop="detail"></span>'
    + '</div>';

  static TOOL_CALL = '<div class="th-tool-call">'
    + '<span class="th-tool-iteration" res-prop="iteration"></span>'
    + '<span class="th-tool-name" res-prop="tool"></span>'
    + '<span class="th-tool-params" res-prop="params"></span>'
    + '<span class="th-tool-duration" res-prop="duration"></span>'
    + '<span class="th-tool-outcome" res-prop="outcome"></span>'
    + '</div>';

  static NOTE = '<div class="th-note-item"><span res-prop="message"></span><pre res-display="data" res-prop="data"></pre></div>';

  static MESSAGE = '<div class="th-conv-msg" res-style="\'th-conv-msg--\' + roleClass">'
    + '<strong res-prop="roleLabel"></strong><pre res-prop="content"></pre></div>';

  static TEMPLATES = {
    thAssertion: RunDetailView.ASSERTION,
    thToolCall: RunDetailView.TOOL_CALL,
    thNote: RunDetailView.NOTE,
    thMessage: RunDetailView.MESSAGE,
  };

  static parts(run, detail) {
    if (!detail) return { assertions: [], toolCalls: [], notes: [], finalResponse: '', messages: [], messageCountText: '', error: '' };
    const parts = HarnessText.detailParts(run, detail);
    return {
      assertions: parts.assertions.map((assertion, index) => RunDetailView._assertion(assertion, index)),
      toolCalls: parts.toolCalls.map((call, index) => RunDetailView._toolCall(call, index)),
      notes: parts.notes.map((note, index) => RunDetailView._note(note, index)),
      finalResponse: parts.fullLog.finalResponse || '',
      messages: parts.conversation.map((message, index) => RunDetailView._message(message, index)),
      messageCountText: ` (${parts.conversation.length} messages)`,
      error: parts.fullLog.error ? String(parts.fullLog.error) : '',
    };
  }

  static _assertion(assertion, index) {
    return {
      key: index,
      passed: !!assertion.passed,
      badge: assertion.passed ? 'Passed' : 'Failed',
      name: assertion.name == null ? '' : String(assertion.name),
      detail: assertion.detail ? String(assertion.detail).substring(0, 100) : '',
    };
  }

  static _toolCall(call, index) {
    return {
      key: index,
      iteration: `${call.iteration}.`,
      tool: call.tool == null ? '' : String(call.tool),
      params: String(JSON.stringify(call.params)).substring(0, 80),
      duration: DurationText.precise(call.durationMs),
      outcome: call.result?.success !== false ? 'ok' : 'err',
    };
  }

  static _note(note, index) {
    let data = '';
    if (note.data) data = typeof note.data === 'string' ? note.data : JSON.stringify(note.data, null, 2);
    return { key: index, message: note.message == null ? '' : String(note.message), data };
  }

  static _message(message, index) {
    const roleClass = message.role === 'assistant' ? 'assistant' : message.role === 'system' ? 'system' : 'user';
    return { key: index, roleClass, roleLabel: `${HarnessText.roleLabel(message.role)}:`, content: message.content || '' };
  }
}
