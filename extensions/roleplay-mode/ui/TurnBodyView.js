import DialogueText from './DialogueText.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RoleplayTemplates from './RoleplayTemplates.js';

export default class TurnBodyView {
  static MARKUP = '<div class="rp-body-rows" res="paragraphs" res-use="paragraph" res-use-by="kind" res-container></div>';

  static NARRATION = '<div class="rp-narr" res-prop="html" res-html></div>';

  static LINE = '<div class="rp-line">' + RoleplayTemplates.face('rp-line-av')
    + '<div class="rp-line-text"><strong class="rp-speaker" res-prop="name"></strong> <span res-prop="html" res-html></span></div></div>';

  static _views = new WeakMap();

  static on(body, onDrawArt) {
    let view = TurnBodyView._views.get(body);
    if (!view) {
      view = new TurnBodyView(onDrawArt).mount(body);
      TurnBodyView._views.set(body, view);
    }
    return view;
  }

  constructor(onDrawArt) {
    this._onDrawArt = onDrawArt;
    this._view = new ResonantView({
      markup: TurnBodyView.MARKUP,
      templates: { paragraph: TurnBodyView.NARRATION, 'paragraph:line': TurnBodyView.LINE },
      state: { paragraphs: [] },
      handlers: { drawArt: (face, event) => this._drawArt(face, event) },
    });
  }

  mount(body) {
    body.classList.add('rp-body');
    this._view.mount(body);
    return this;
  }

  show(content, characters) {
    this._view.set({ paragraphs: DialogueText.paragraphs(content, characters) }).flush();
    return this;
  }

  _drawArt(face, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    if (this._onDrawArt) this._onDrawArt(face.charId);
  }
}
