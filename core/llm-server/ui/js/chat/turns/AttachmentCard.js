import ChatIcons from '../ChatIcons.js';
import CodeHighlighter from '../../markdown/CodeHighlighter.js';

export default class AttachmentCard {
  static HEAD = `${ChatIcons.paperclip}<span class="cm-attach-name" res-prop="name"></span><span class="cm-attach-meta" res-prop="meta"></span>`;

  static TEMPLATES = {
    attachmentCard: '<div class="cm-attach-card cm-attach-static" res-style="item.failed ? \'cm-attach-failed\' : \'\'">'
      + `<span class="cm-attach-head">${AttachmentCard.HEAD}</span></div>`,
    'attachmentCard:file': '<details class="cm-attach-card" res-ontoggle="res.fillAttachment">'
      + `<summary class="cm-attach-head">${AttachmentCard.HEAD}<span class="cm-attach-chev">${ChatIcons.chevron}</span></summary>`
      + '<div class="cm-attach-body" res-prop="bodyHtml" res-html></div></details>',
  };

  static row(att, index) {
    return {
      key: index + ':' + att.name, kind: att.kind === 'file' ? 'file' : 'static', failed: att.kind === 'failed',
      name: att.name, meta: AttachmentCard.metaText(att), content: att.content || '', bodyHtml: '',
    };
  }

  static handlers(drawNow) {
    return {
      fillAttachment: (row, event) => {
        if (!event.target.open || row.bodyHtml) return;
        row.bodyHtml = '<pre><code>' + CodeHighlighter.highlight(row.content) + '</code></pre>';
        drawNow();
      },
    };
  }

  static metaText(att) {
    if (att.kind === 'region') return 'marked area' + (att.meta ? ': ' + att.meta : '');
    if (att.kind === 'failed') return 'failed' + (att.meta ? ': ' + att.meta : '');
    if (att.kind === 'binary') return att.meta ? att.meta + ' · not embedded' : 'not embedded';
    return att.meta || '';
  }
}
