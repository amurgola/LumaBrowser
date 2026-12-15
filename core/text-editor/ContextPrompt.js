class ContextPrompt {
  static system(toolPrompt, context) {
    const parts = [toolPrompt];
    if (context.initiator.label) parts.push(`The editor was opened by: ${context.initiator.label}.`);
    if (context.prompt) parts.push(`Instructions from the editor's owner:\n${context.prompt}`);
    for (const extra of context.additionalContexts) parts.push(`${extra.label || 'Context'}:\n${extra.text}`);
    return parts.join('\n\n');
  }
}

module.exports = ContextPrompt;
