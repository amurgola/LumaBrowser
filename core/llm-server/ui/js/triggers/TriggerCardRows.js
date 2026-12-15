import HtmlEscaper from '../format/HtmlEscaper.js';
import TriggerCardButtons from './TriggerCardButtons.js';
import TriggerIcons from './TriggerIcons.js';
import TriggerSourceRows from './TriggerSourceRows.js';
import TriggerStatusLines from './TriggerStatusLines.js';
import TriggerText from './TriggerText.js';

export default class TriggerCardRows {
  static MARKUP = '<div class="cm-trig-head">'
    + '<span class="cm-trig-dot" res-style="dot"></span>'
    + '<span class="cm-trig-title" res="title"></span>'
    + '<span class="cm-trig-meta" res="fires" res-display="fires"></span>'
    + '</div>'
    + '<div style="display:contents" res="sources" res-use="trigCardSource" res-use-by="kind" res-container></div>'
    + '<div class="cm-trig-secretrow" res-display="secretShown">'
    + '<span class="cm-trig-last" res-style="secretSet ? \'ok\' : \'error\'">'
    + '<span style="display:contents" res-display="secretSet">' + TriggerIcons.CHECK + '</span><span res="secretText"></span></span> '
    + '<span style="display:contents" res="secretLink" res-use="trigCardLink" res-container></span>'
    + '<div class="cm-trig-compose-row" res-display="secretOpen">'
    + '<input type="password" class="cm-trig-secret" autocomplete="off" res="secretValue" res-attr="{ placeholder: secretPlaceholder }">'
    + '<span style="display:contents" res="secretButtons" res-use="trigCardButton" res-container></span>'
    + '</div></div>'
    + '<div style="display:contents" res="lines" res-use="trigCardLine" res-use-by="kind" res-container></div>'
    + '<div class="cm-trig-actions" res="buttons" res-use="trigCardButton" res-container></div>'
    + '<div class="cm-trig-compose" res-display="composerOpen">'
    + '<textarea class="cm-trig-ta" rows="3" spellcheck="false" placeholder="JSON body, or plain text" res="composeText"></textarea>'
    + '<div class="cm-trig-compose-row"><span class="cm-trig-hint" res="composerHint"></span>'
    + '<span style="display:contents" res="composerButtons" res-use="trigCardButton" res-container></span></div>'
    + '</div>';

  static TEMPLATES = {
    trigCardButton: '<button type="button" class="cm-sched-btn" res-prop="text" res-format="trigCardFace" '
      + 'res-style="item.primary ? \'primary\' : \'\'" '
      + 'res-attr="{ disabled: item.disabled === true, \'data-act\': item.act, \'data-decision\': item.decision || null }"></button>',
    trigCardLink: '<button type="button" class="cm-trig-link" res-prop="text" '
      + 'res-attr="{ \'data-act\': item.act, \'data-version\': item.version || null }"></button>',
    trigCardCopy: '<button type="button" class="cm-trig-icon" res-prop="text" res-format="trigCardFace" '
      + 'res-attr="{ \'data-act\': item.act, \'data-url\': item.url, title: item.title }"></button>',
    trigCardSource: '<div class="cm-trig-url"><span class="cm-trig-url-scope" res-prop="scope"></span>'
      + '<code class="cm-trig-url-text" res-prop="text" res-attr="{ title: item.title || null }"></code>'
      + '<span style="display:contents" res-prop="copy" res-use="trigCardCopy"></span></div>',
    'trigCardSource:more': '<details class="cm-trig-more"><summary>All URLs</summary>'
      + '<div style="display:contents" res-prop="urls" res-use="trigCardSource"></div></details>',
    'trigCardSource:hint': '<div class="cm-trig-hint" res-prop="text"></div>',
    'trigCardSource:error': '<div class="cm-trig-last error" res-prop="text"></div>',
    trigCardLine: '<div res-style="item.cls"><span style="display:contents" res-prop="text" res-format="trigCardFace"></span>'
      + '<span style="display:contents" res-prop="links" res-use="trigCardLink"></span></div>',
    'trigCardLine:approval': '<div class="cm-trig-approval">'
      + '<div class="cm-trig-last error">Waiting for your approval: <code res-prop="tool"></code> <span res-prop="detail"></span></div>'
      + '<code class="cm-trig-approval-params" res-prop="params" res-display="item.params"></code>'
      + '<div class="cm-trig-actions" res-prop="buttons" res-use="trigCardButton"></div></div>',
    'trigCardLine:sample': '<div class="cm-trig-sample"><span class="cm-trig-label">Sample</span><code res-prop="text"></code></div>',
  };

  static TRANSFORMS = {
    trigCardFace: (text, item) => {
      const icon = item && (item.check ? TriggerIcons.CHECK : TriggerIcons[item.icon]);
      return (icon || '') + HtmlEscaper.escape(text == null ? '' : String(text));
    },
  };

  static state(t, state, now = Date.now()) {
    const headline = TriggerText.headline(t, state.running);
    return {
      dot: headline.cls,
      title: headline.text,
      fires: t.status === 'armed' ? TriggerCardRows._fires(t, now) : '',
      sources: TriggerSourceRows.rows(t, state),
      ...TriggerSourceRows.secret(t, state),
      lines: TriggerStatusLines.rows(t, state, now),
      ...TriggerCardButtons.state(t, state),
    };
  }

  static _fires(t, now) {
    return (t.fireCount || 0) + ' fire' + (t.fireCount === 1 ? '' : 's')
      + (t.lastFiredAt ? ', last ' + TriggerText.when(t.lastFiredAt, now) + (t.lastStatus ? ' (' + t.lastStatus + ')' : '') : '');
  }
}
