class SiteSetupPrompt {
  static START_MESSAGE = 'Start the setup.';

  static build({ label, source, url, steps = [], instructions = '' }) {
    return [
      SiteSetupPrompt._goal(label, source, url),
      SiteSetupPrompt._steps(steps),
      SiteSetupPrompt.RULES,
      String(instructions || '').trim(),
    ].filter(Boolean).join('\n\n');
  }

  static RULES = [
    'Rules:',
    '- Your page tools act on that one tab. Do not open other tabs and do not leave the site except where a step says so.',
    '- Do the steps in order and do nothing the steps do not ask for. Never change any other setting of the account.',
    '- Look before you act: read the page, then click or type. After an action, check that the page changed as expected.',
    '- If a sign-in, a CAPTCHA, a second factor or a confirmation only the user can give blocks a step, call ask_user_takeover and say what they need to do.',
    '- If you are stuck (the page is not what the steps describe, a control is missing, or an action keeps having no effect), do not give up and do not guess: call ask_user_takeover and tell the user, in one or two short sentences, exactly what to do on the page to get to the next step. When they answer that they are there, look at the page again and carry on.',
    '- Never write a password, key or token in your replies, and do not read one back to the user.',
    '- Stop only when the user has been asked and the step still cannot be done. Then say plainly which step failed and what you saw.',
    '- When the steps are done, answer with one or two short sentences: what is set up now and what the user does next.',
  ].join('\n');

  static _goal(label, source, url) {
    const who = source ? ` for ${source}` : '';
    return `You are carrying out a setup${who} in the user's own browser tab, which they are watching: "${label}". `
      + `The tab is on ${url || 'the site'}. The user read the steps below and pressed Start, so they expect exactly these steps.`;
  }

  static _steps(steps) {
    const lines = (steps || []).map((step, index) => `${index + 1}. ${step}`);
    return lines.length ? `Steps:\n${lines.join('\n')}` : '';
  }
}

module.exports = SiteSetupPrompt;
