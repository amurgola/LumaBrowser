# SiteSetupPrompt

`core/site-setup/SiteSetupPrompt.js`

The system prompt of a model-driven site setup: the goal, the exact steps the
user agreed to on the island, the rules for acting in a tab the user is
watching, and the offer's own guidance.

## Methods

- `SiteSetupPrompt.START_MESSAGE`: `'Start the setup.'`, the one user message
  of the hidden conversation.
- `SiteSetupPrompt.build({ label, source, url, steps = [], instructions = '' })`:
  the goal paragraph (the offer's label, who offers it, the tab's address),
  `Steps:` with the steps numbered from 1, `RULES`, then the offer's
  instructions. Empty parts are left out; parts are separated by a blank line.
- `SiteSetupPrompt.RULES`: stay in the one tab and on the site; do the steps in
  order and nothing else; look before acting; call `ask_user_takeover` for a
  sign-in, CAPTCHA, second factor or confirmation only the user can give;
  when stuck (the control is not there, the page looks different, the same
  action failed twice), call `ask_user_takeover` and tell the user exactly
  what to do on the page instead of giving up or guessing, then look again
  when they answer; never write a password, key or token in a reply; stop
  only when the user has been asked and the step still cannot be done, and
  say which step failed; close with one or two short sentences.

## Why

The steps in the prompt are the same strings the island's plan card showed, so
the user agrees to exactly what the model is then told to do.

A model that cannot find its way used to end the setup with a paragraph about
what it saw (a real ClickUp run, 2026-12-04). The user is sitting at the page
and can usually get it one click further, so being stuck is now a question to
them, and a failure only after that.
