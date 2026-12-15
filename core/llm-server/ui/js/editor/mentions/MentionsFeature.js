import EditorFeature from '../EditorFeature.js';
import MentionSet from './MentionSet.js';
import MentionMenu from './MentionMenu.js';

const BLUR_CLOSE_MS = 150;

export default class MentionsFeature extends EditorFeature {
  static ID = 'mentions';
  static PROMPT_FEATURE = 'prompt';

  attach(editor) {
    super.attach(editor);
    this._set = MentionSet.restore(editor.options.mentions, editor.surface.text);
    this._promptRange = null;
    this._menu = new MentionMenu(editor.host, editor.surface, {
      search: (query) => (editor.options.searchMentions ? editor.options.searchMentions(query) : { items: [] }),
      pick: (item, trigger) => this._mention(item, trigger),
      prompt: (trigger) => this._promptWriter().write(trigger),
      canPrompt: () => !!this._promptWriter() && this._promptWriter().isOffered(),
      isMention: (start) => this._set.list().some((mention) => mention.start === start),
      onPrompt: (range) => { this._promptRange = range; this._renderMarks(); },
    });
    this._renderMarks();
    for (const mention of this._set.list()) this._fetchContext(mention);
  }

  detach() {
    this._menu.close();
  }

  onChange(text, _change, before) {
    if (this._set.follow(before, text)) this._changed();
    this._renderMarks();
  }

  onInput() {
    this._menu.follow();
  }

  onSelection(how) {
    if (how === 'pointer') this._menu.follow();
  }

  onBlur() {
    setTimeout(() => this._menu.close(), BLUR_CLOSE_MS);
  }

  onKey(event) {
    return this._menu.onKey(event);
  }

  onClipboard(event, cut) {
    const surface = this.editor.surface;
    const { start, end } = surface.selection;
    if (start === end || !event.clipboardData || !this._set.touches(start, end)) return false;
    event.preventDefault();
    event.clipboardData.setData('text/plain', this._set.plainText(surface.text, start, end));
    if (cut) this.editor.replace(start, end, '', { inputType: 'deleteByCut' });
    return true;
  }

  holdsCursor() {
    return this._menu.isOpen();
  }

  dismiss() {
    this._menu.close();
  }

  contexts() {
    return this._set.contexts();
  }

  _promptWriter() {
    return this.editor.feature(MentionsFeature.PROMPT_FEATURE);
  }

  _mention(item, trigger) {
    const tag = MentionSet.tag(item.label);
    this.editor.replace(trigger.start, trigger.end, `${tag} `, { source: 'mention', label: `Mentioned ${tag}` });
    const key = this._set.add(item, trigger.start);
    this._renderMarks();
    this._changed();
    this._fetchContext(this._set.list().find((mention) => mention.key === key));
  }

  _renderMarks() {
    const text = this.editor.surface.text;
    const marks = this._set.list().map((mention) => ({ start: mention.start, end: mention.end, className: 'pe-mention' }));
    const prompt = this._promptRange && this._promptRange.end <= text.length ? this._promptRange : null;
    if (prompt) marks.push({ start: prompt.start, end: prompt.end, className: 'pe-prompt' });
    this.editor.mark(MentionsFeature.ID, marks);
  }

  async _fetchContext(mention) {
    if (!mention || !this.editor.options.mentionContext) return;
    try {
      const found = await this.editor.options.mentionContext({ source: mention.source, kind: mention.kind, id: mention.id });
      this._set.setContext(mention.key, found && found.text);
    } catch (_) {}
  }

  _changed() {
    this.editor.notify('mentions', this._set.toJSON());
  }
}
