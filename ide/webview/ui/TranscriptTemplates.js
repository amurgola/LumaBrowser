import PageIcons from './PageIcons.js';

export default class TranscriptTemplates {
  static USER = '<div class="block user"><span res-prop="text"></span>'
    + '<span class="ctx" res-display="item.contextText" res-prop="contextText"></span></div>';

  static NOTE = '<div class="block note" res-style="item.level" res-prop="text"></div>';

  static ERROR = '<div class="block errblock" res-prop="text"></div>';

  static ARTIFACT = `<div class="block"><span class="artifact"><span class="g">${PageIcons.ICONS.artifact}</span>`
    + '<span res-prop="title"></span> <span class="l" res-display="item.typeText" res-prop="typeText"></span></span></div>';

  static SUMMARY = '<div class="block summary" res-style="item.stopped ? \'stopped\' : \'\'">'
    + `<span class="g">${PageIcons.ICONS.done}</span><span res-prop="text"></span></div>`;

  static ANSWER = '<div class="block asst" res-prop="html" res-html res-attr="{ \'data-block\': item.key }"></div>';

  static REASONING = '<div class="block reasoning" res-style="item.open ? \'open\' : \'\'">'
    + `<div class="rh" res-onclick="res.toggleReasoning">${PageIcons.ICONS.chevron}<span res-prop="headText"></span></div>`
    + '<div class="rb" res-prop="text"></div></div>';

  static STEP_BODY = '<div class="body" res-display="item.hasBody" res-style="item.diff ? \'diff\' : \'\'">'
    + '<span class="more" res-display="item.moreBefore" res-prop="moreBefore"></span>'
    + '<span class="lines" res-prop="diffLines" res-use="diffLine"></span>'
    + '<span res-prop="output"></span>'
    + '<span class="more" res-display="item.moreAfter" res-prop="moreAfter"></span></div>';

  static TOOL_TITLE = '<b res-prop="verb"></b> <span class="d" res-prop="detail"></span>';
  static FILE_TITLE = '<b res-prop="verb"></b> <a class="file d" res-attr="{ \'data-path\': item.path }" '
    + 'res-onclick="res.openFile" res-prop="detail"></a>';
  static AGENT_TITLE = '<b>Agent</b> <span class="d" res-prop="detail"></span>';

  static STEP_ACTIONS = '<div class="act" res-prop="actions" res-use="stepAction"></div>';

  static TEMPLATES = {
    block: TranscriptTemplates.NOTE,
    'block:user': TranscriptTemplates.USER,
    'block:note': TranscriptTemplates.NOTE,
    'block:error': TranscriptTemplates.ERROR,
    'block:artifact': TranscriptTemplates.ARTIFACT,
    'block:summary': TranscriptTemplates.SUMMARY,
    'block:asst': TranscriptTemplates.ANSWER,
    'block:reasoning': TranscriptTemplates.REASONING,
    'block:tool': TranscriptTemplates.step(TranscriptTemplates.TOOL_TITLE, true),
    'block:toolFile': TranscriptTemplates.step(TranscriptTemplates.FILE_TITLE, true),
    'block:agent': TranscriptTemplates.step(TranscriptTemplates.AGENT_TITLE, false),
    stepAction: '<button res-prop="label" res-attr="{ title: item.title }" res-onclick="res.stepAction"></button>',
    diffLine: '<span res-style="item.cls" res-prop="text"></span>',
    liveStatus: '<span class="status"><span class="spin"></span><span res-prop="text"></span></span>',
  };

  static step(titleHtml, withBody) {
    return '<div class="block tool" res-style="item.phase" res-attr="{ \'data-block\': item.key }"><div class="row">'
      + '<div class="g" res-prop="glyph" res-html></div>'
      + `<div class="t">${titleHtml}</div><div class="s" res-prop="summary"></div>`
      + `${withBody ? TranscriptTemplates.STEP_ACTIONS : ''}</div>${withBody ? TranscriptTemplates.STEP_BODY : ''}</div>`;
  }
}
