import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class LitePanelTemplates {
  static ARTIFACTS = '<div class="ai-lite-artifacts" res-display="artifacts.length > 0" res-prop="artifacts" res-use="aiArtifact" res-use-by="kind"></div>';

  static ARTIFACT_OPEN = '<button type="button" class="ai-msg-step success ai-lite-artifact" title="Open it in a new tab" res-prop="text" '
    + 'res-attr="{ \'data-artifact-id\': artifactId }" res-onclick="res.openArtifact"></button>';

  static ARTIFACT_PLAIN = '<div class="ai-msg-step success ai-lite-artifact" res-prop="text"></div>';

  static MESSAGE_ID = 'res-attr="{ \'data-msg-id\': msgId || null }"';

  static USER = `<div class="ai-lite-contents"><div class="ai-msg ai-msg-user" ${LitePanelTemplates.MESSAGE_ID}>`
    + '<span class="ai-msg-label">You:</span><span class="ai-msg-content" res-prop="text"></span></div>'
    + `${LitePanelTemplates.ARTIFACTS}</div>`;

  static ASSISTANT = `<div class="ai-lite-contents"><div class="ai-msg ai-msg-assistant" ${LitePanelTemplates.MESSAGE_ID}>`
    + '<span class="ai-msg-label">AI:</span><span class="ai-msg-content" res-prop="html" res-html></span></div>'
    + `${LitePanelTemplates.ARTIFACTS}</div>`;

  static TASK_NOTICE = `<div class="ai-lite-contents"><div class="ai-msg-step ai-lite-task-notice" res-prop="text" ${LitePanelTemplates.MESSAGE_ID}></div>`
    + `${LitePanelTemplates.ARTIFACTS}</div>`;

  static TURN = '<div class="ai-lite-turn">'
    + '<details class="ai-run-group" res-display="runShown" res-attr="{ open: runOpen }"><summary>'
    + '<span class="ai-run-title" res-prop="runTitle"></span><span class="ai-run-meta" res-prop="runMeta"></span></summary>'
    + '<div class="ai-run-body" res-prop="steps" res-use="aiStep" res-use-by="kind"></div></details>'
    + `<div class="ai-msg ai-msg-assistant" res-display="msgShown" ${LitePanelTemplates.MESSAGE_ID}>`
    + '<span class="ai-msg-label">AI:</span><span class="ai-msg-content" res-prop="html" res-html></span></div>'
    + LitePanelTemplates.ARTIFACTS
    + '<div class="ai-msg-step" res-display="stopped">Stopped before finishing.</div>'
    + '<div class="ai-msg-step error" res-display="errorText" res-prop="errorText"></div></div>';

  static STEP = '<div class="ai-msg-step" res-style="status" res-prop="text"></div>';

  static CARD = '<div class="ai-lite-card"><b res-prop="title"></b><span class="ai-lite-card-det" res-prop="detail"></span>'
    + '<div class="ai-lite-card-actions" res-prop="buttons" res-use="aiCardButton"></div></div>';

  static CARD_BUTTON = UiParts.button({ labelProp: 'label', on: 'answerCard', attrs: 'disabled: disabled' })
    .replace('<button ', '<button res-style="tone" ');

  static HISTORY_ITEM = '<button type="button" class="ai-history-item" res-style="active ? \'active\' : \'\'" res-attr="{ title: title }" '
    + 'res-onclick="res.openConversation"><span class="ai-history-title" res-prop="title"></span><span class="ai-history-meta" res-prop="time"></span></button>';

  static HISTORY_EMPTY = '<div class="ai-history-empty">No conversations yet.</div>';

  static TOOL_GROUP = '<div class="ai-chat-tools-group" res-prop="label"></div>';
  static TOOL = UiParts.check('enabled', { labelProp: 'label', on: 'toggleTool' });
  static TOOL_NOTE = '<div class="ai-chat-tools-note" res-prop="text"></div>';

  static TEMPLATES = {
    aiRow: LitePanelTemplates.ASSISTANT,
    'aiRow:user': LitePanelTemplates.USER,
    'aiRow:taskNotice': LitePanelTemplates.TASK_NOTICE,
    'aiRow:turn': LitePanelTemplates.TURN,
    aiStep: LitePanelTemplates.STEP,
    'aiStep:card': LitePanelTemplates.CARD,
    'aiStep:open': LitePanelTemplates.ARTIFACT_OPEN,
    'aiStep:plain': LitePanelTemplates.ARTIFACT_PLAIN,
    aiCardButton: LitePanelTemplates.CARD_BUTTON,
    aiArtifact: LitePanelTemplates.ARTIFACT_PLAIN,
    'aiArtifact:open': LitePanelTemplates.ARTIFACT_OPEN,
    aiHistoryItem: LitePanelTemplates.HISTORY_ITEM,
    aiHistoryEmpty: LitePanelTemplates.HISTORY_EMPTY,
    aiToolEntry: LitePanelTemplates.TOOL_NOTE,
    'aiToolEntry:group': LitePanelTemplates.TOOL_GROUP,
    'aiToolEntry:tool': LitePanelTemplates.TOOL,
  };
}
