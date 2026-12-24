const DocumentKinds = require('./DocumentKinds');

const GENERAL = [
  {
    id: 'shorten',
    label: 'Shorten',
    working: 'Shortening...',
    instruction: 'Say the same in clearly fewer words: cut filler, repetition and detail that carries nothing, and keep '
      + 'every fact, name and number that matters. Each option is shorter than the passage; make them differ in how '
      + 'much they cut. The note says roughly how much shorter the option is.',
  },
  {
    id: 'expand',
    label: 'Expand',
    working: 'Expanding...',
    instruction: 'Develop the passage: add detail, a reason or an example that fits the text around it and stays true '
      + 'to what the text and its context already establish. Each option is longer than the passage, at most about '
      + 'twice its length. The note says what the option adds.',
  },
  {
    id: 'tone',
    label: 'Change tone',
    working: 'Trying other tones...',
    instruction: 'Keep the meaning and roughly the length, and change the tone. Write three options: one more formal, '
      + 'one warmer and friendlier, one more direct. The note of each option names its tone in one or two words.',
  },
];

class WritingActions {
  static CHECK_ID = 'check';

  static for(kindId = null) {
    return kindId ? [...GENERAL, WritingActions._check(DocumentKinds.of(kindId))] : [...GENERAL];
  }

  static _check(kind) {
    return {
      id: WritingActions.CHECK_ID,
      label: kind.check.label,
      working: 'Checking...',
      instruction: `Check the selected passage against the context given above, which is what the rest of the document says: ${kind.check.against}. `
        + 'Go through the passage detail by detail and find every one that contradicts the context. An option is the '
        + 'passage with all of them corrected by the smallest changes, and its note names each thing it contradicted; '
        + 'give more than one option only where a correction could go different ways. Something new that the context '
        + 'does not mention is not a contradiction, and neither is a matter of style.',
      empty: kind.check.empty,
      think: true,
    };
  }
}

module.exports = WritingActions;
