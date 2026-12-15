import EditorFeature from '/llm-ui/js/editor/EditorFeature.js';

export default class NoteSoFarFeature extends EditorFeature {
  static ID = 'notes.note-so-far';
  static MAX_CHARACTERS = 6000;

  constructor({ title, textBefore }) {
    super();
    this._title = title;
    this._textBefore = textBefore;
  }

  contexts() {
    const text = this._textBefore.trim();
    if (!text) return [];
    const kept = text.length > NoteSoFarFeature.MAX_CHARACTERS ? `...${text.slice(-NoteSoFarFeature.MAX_CHARACTERS)}` : text;
    return [{ label: `The note "${this._title()}" so far, above the part being written`, text: kept }];
  }
}
