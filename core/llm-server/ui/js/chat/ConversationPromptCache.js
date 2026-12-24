export default class ConversationPromptCache {
  static livesOn(state, modelRef) {
    const chatModel = state.modelRef || state.defaultRef;
    if (!modelRef || modelRef !== chatModel || !state.messages.length) return false;
    const listed = state.models.find((model) => model.ref === chatModel);
    return !listed || !!listed.isLocal;
  }

  static lostTo(editor, holdsConversationOn) {
    const allowed = editor.capabilities();
    if (!allowed || !allowed.model || !holdsConversationOn(allowed.model)) return false;
    editor.refreshCapabilities();
    return !allowed.sidePromptsKept;
  }
}
