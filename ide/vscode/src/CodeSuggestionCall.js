'use strict';

class CodeSuggestionCall {
  static PATH = 'tools/suggestion';
  static BEFORE_CHARACTERS = 8000;
  static AFTER_CHARACTERS = 3000;

  static frame(requestId, about, ideName) {
    return {
      requestId,
      method: 'POST',
      path: CodeSuggestionCall.PATH,
      body: {
        context: {
          contextType: 'code',
          initiator: { kind: 'ide', id: 'vscode', label: `${ideName} editor` },
          tools: ['suggestion'],
          path: String(about.path || ''),
          language: String(about.language || ''),
        },
        args: {
          before: String(about.before || '').slice(-CodeSuggestionCall.BEFORE_CHARACTERS),
          after: String(about.after || '').slice(0, CodeSuggestionCall.AFTER_CHARACTERS),
        },
      },
    };
  }

  static suggestionOf(body) {
    const suggestion = body && body.success === true && body.data ? body.data.suggestion : '';
    return typeof suggestion === 'string' && suggestion.trim() ? suggestion : '';
  }
}

module.exports = CodeSuggestionCall;
