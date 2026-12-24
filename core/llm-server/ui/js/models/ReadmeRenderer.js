import ReadmeBlocks from './ReadmeBlocks.js';
import ReadmeHtml from './ReadmeHtml.js';
import ReadmeInline from './ReadmeInline.js';
import ReadmeLinks from './ReadmeLinks.js';
import ReadmeLiterals from './ReadmeLiterals.js';
import ReadmeVault from './ReadmeVault.js';

export default class ReadmeRenderer {
  static EMPTY = '<div class="ms-dim">No model card.</div>';

  static render(source, { repoId } = {}) {
    if (!source) return ReadmeRenderer.EMPTY;
    const vault = new ReadmeVault();
    const links = new ReadmeLinks(vault, repoId);
    const inline = new ReadmeInline(vault, links);
    let text = ReadmeRenderer._normalize(String(source));
    text = new ReadmeLiterals(vault).vault(text);
    text = new ReadmeHtml(vault, inline, links).rewrite(text);
    return vault.restore(new ReadmeBlocks(inline).render(text));
  }

  static _normalize(source) {
    return ReadmeVault.sanitize(source)
      .replace(/\r\n?/g, '\n')
      .replace(/^[ \t]*\t[ \t]*/gm, (indent) => indent.replace(/\t/g, '    '));
  }
}
