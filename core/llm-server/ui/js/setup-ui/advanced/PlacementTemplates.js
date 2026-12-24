import ChatIcons from '../../chat/ChatIcons.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';
import UiParts from '../../templates/UiParts.js';

export default class PlacementTemplates {
  static DROP = ' res-ondragover="res.dragOver" res-ondragleave="res.dragLeave" res-ondrop="res.dropOn"';

  static RUNNING_TITLE = 'Where this model is loaded right now. Drag its chip onto a card to keep it there.';

  static PART = '<span res-prop="text"></span>';
  static PART_META = '<span class="adv-lane-meta" res-prop="text"></span>';
  static PART_TAG = '<span class="luma-tag" res-prop="text"></span>';
  static PART_PROBLEM = '<span class="luma-badge bad" res-prop="text"></span>';
  static PART_OFFLOAD = '<span class="adv-offload" res-prop="text"></span>';
  static PART_STRONG = '<b res-prop="text"></b>';
  static PART_EARLIER = UiParts.button({
    iconHtml: ChatIcons.chevronLeft, on: 'reorder', tone: 'ghost', small: true, attrs: "title: 'Fill earlier', 'aria-label': 'Fill earlier'",
  });
  static PART_LATER = UiParts.button({
    iconHtml: ChatIcons.chevronRight, on: 'reorder', tone: 'ghost', small: true, attrs: "title: 'Fill later', 'aria-label': 'Fill later'",
  });

  static CHIP = '<span class="adv-chip" draggable="true" res-style="cls" res-attr="{ \'data-slot\': slot }" res-ondragstart="res.chipDrag">'
    + '<span res-prop="label"></span>'
    + '<span class="adv-chip-state" res-prop="stateText" res-display="stateText" res-style="offload ? \'offload\' : \'\'"></span>'
    + '<span class="sz" res-prop="modelId"></span>'
    + '<span class="sz" res-prop="size" res-display="size"></span>'
    + '<span class="need" res-display="!size">needs test</span>'
    + UiParts.button({ labelProp: 'cutLabel', on: 'openSplit', tone: 'ghost', small: true, cls: 'adv-cut', display: 'canSplit', attrs: "draggable: 'false'" })
      .replace('<button ', '<button res-onmousedown="res.holdChip" res-ondragstart="res.stopDrag" ')
    + '</span>';

  static CONTEXT_CHIP = '<span class="adv-chip ctx" draggable="true" res-attr="{ \'data-slot\': slot }" res-ondragstart="res.chipDrag">'
    + '<span>LLM Context</span><span class="sz" res-prop="where"></span></span>';

  static RUNNING_MARK = `<span class="adv-running" title="${HtmlEscaper.escape(PlacementTemplates.RUNNING_TITLE)}" `
    + 'res-style="cls" res-attr="{ \'data-running\': slot }"><span res-prop="label"></span><span class="sz" res-prop="where"></span></span>';

  static SINGULARITY = `<div class="adv-sing" res-style="dropping ? 'drop' : ''" res-attr="{ 'data-sing': id }"${PlacementTemplates.DROP}>`
    + '<div class="adv-sing-head"><span res-prop="headText"></span>'
    + UiParts.button({ label: 'Remove', on: 'removeSingularity', tone: 'ghost', small: true }) + '</div>'
    + '<div class="adv-sing-chips" res-prop="chips" res-use="advChip" res-use-by="kind"></div></div>';

  static ORDER = '<span class="ord" res-prop="parts" res-use="advPart" res-use-by="kind"></span>';

  static LANE = `<div class="adv-lane" res-style="kindClass + (dropping ? ' drop' : '')" res-attr="{ 'data-lane': id }"${PlacementTemplates.DROP}>`
    + '<div class="adv-lane-head"><span class="adv-lane-name" res-prop="name"></span>'
    + '<span class="adv-lane-meta" res-prop="meta" res-use="advPart" res-use-by="kind" res-display="meta.length"></span>'
    + '<div class="adv-lane-actions" res-display="canUngroup">'
    + UiParts.button({ label: 'Ungroup', on: 'ungroup', tone: 'ghost', small: true }) + '</div></div>'
    + '<div class="adv-order" res-prop="order" res-use="advOrder" res-display="order.length"></div>'
    + '<div class="adv-lane-meta" res-prop="freeText" res-display="freeText" res-style="freeClass"></div>'
    + '<div class="adv-plan" res-display="hasPlan" res-style="planOver ? \'over\' : \'\'">'
    + '<i res-attr="{ style: \'width:\' + planWidth }"></i><div class="adv-plan-cap" res-prop="planText"></div></div>'
    + '<div class="adv-lane-actions" res-display="canAddSingularity">'
    + UiParts.button({ label: 'Add singularity', on: 'addSingularity', small: true, iconHtml: ChatIcons.plus,
      attrs: "title: 'Members share this card: one loaded at a time'" })
    + '</div>'
    + '<div class="adv-lane-chips" res-prop="chips" res-use="advChip" res-use-by="kind"></div>'
    + '<div class="adv-lane-sings" res-prop="singularities" res-use="advSing"></div></div>';

  static SEGMENT = '<button type="button" res-prop="label" res-style="item.active ? \'active\' : \'\'" res-onclick="res.segment" '
    + 'res-attr="{ \'aria-pressed\': item.active ? \'true\' : \'false\', \'data-rig\': item.rig }"></button>';

  static COMBINE_CHOICE = '<label class="luma-check"><input type="checkbox" res-prop="picked"><span res-prop="text"></span>'
    + '<span res-prop="tags" res-use="advPart" res-use-by="kind" res-display="tags.length"></span></label>';

  static TEST_STEP = '<div class="adv-test-card"><img alt="" res-display="src" res-attr="{ src: src || null }">'
    + '<div class="t"><b res-prop="label"></b><span res-prop="detail"></span></div>'
    + '<div class="adv-timing" res-prop="timing" res-use="advTiming" res-display="timing.length"></div></div>';
  static TIMING = '<span><b res-prop="name"></b><span res-prop="value"></span></span>';

  static PLACEMENT_ROW = '<tr><td><span res-prop="label"></span><div class="adv-lane-meta" res-prop="modelId"></div></td>'
    + '<td><span res-prop="where" res-use="advPart" res-use-by="kind"></span> '
    + '<span class="adv-lane-meta" res-prop="note" res-display="note"></span></td></tr>';

  static VRAM_ROW = '<tr><td><span class="adv-leg-item" res-style="cls"></span><span res-prop="label"></span></td>'
    + '<td class="num" res-prop="vram"></td><td class="num" res-prop="ram"></td></tr>';

  static DEVICE_ROW = '<tr><td><span res-prop="name"></span> <span class="adv-lane-meta" res-prop="model"></span></td>'
    + '<td class="num" colspan="2"><span res-prop="peak"></span> '
    + '<span class="adv-lane-meta" res-prop="overBaseline" res-display="overBaseline"></span></td></tr>';

  static canvas() {
    return {
      advPart: PlacementTemplates.PART,
      'advPart:meta': PlacementTemplates.PART_META,
      'advPart:tag': PlacementTemplates.PART_TAG,
      'advPart:problem': PlacementTemplates.PART_PROBLEM,
      'advPart:offload': PlacementTemplates.PART_OFFLOAD,
      'advPart:strong': PlacementTemplates.PART_STRONG,
      'advPart:earlier': PlacementTemplates.PART_EARLIER,
      'advPart:later': PlacementTemplates.PART_LATER,
      advChip: PlacementTemplates.CHIP,
      'advChip:ctx': PlacementTemplates.CONTEXT_CHIP,
      'advChip:running': PlacementTemplates.RUNNING_MARK,
      advSing: PlacementTemplates.SINGULARITY,
      advOrder: PlacementTemplates.ORDER,
      advLane: PlacementTemplates.LANE,
      advSegment: PlacementTemplates.SEGMENT,
      advCombineChoice: PlacementTemplates.COMBINE_CHOICE,
    };
  }

  static testRender() {
    return {
      advPart: PlacementTemplates.PART,
      'advPart:meta': PlacementTemplates.PART_META,
      'advPart:offload': PlacementTemplates.PART_OFFLOAD,
      advTestStep: PlacementTemplates.TEST_STEP,
      advTiming: PlacementTemplates.TIMING,
      advPlacementRow: PlacementTemplates.PLACEMENT_ROW,
      advVramRow: PlacementTemplates.VRAM_ROW,
      advDeviceRow: PlacementTemplates.DEVICE_ROW,
    };
  }
}
