import MarkdownRenderer from '../../markdown/MarkdownRenderer.js';
import BlockSplitter from './BlockSplitter.js';

const QUOTE_MARK = /^\s{0,3}> ?/;

export default class BlockRenderer {
  static html(block, decorate) {
    if (BlockSplitter.isBlank(block.text)) return '';
    const html = BlockRenderer._markdown(block);
    return decorate ? decorate(html) : html;
  }

  static _markdown(block) {
    if (block.kind === 'quote') {
      const inner = block.text.split('\n').map((line) => line.replace(QUOTE_MARK, '')).join('\n');
      return `<blockquote>${MarkdownRenderer.render(inner)}</blockquote>`;
    }
    if (block.kind === 'code' && !BlockSplitter.isClosedFence(block.text)) return MarkdownRenderer.render(`${block.text}\n\`\`\``);
    return MarkdownRenderer.render(block.text);
  }
}
