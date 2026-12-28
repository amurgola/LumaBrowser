import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import ExtIcons from '../../ui-kit/ui/ExtIcons.js';
import PanelText from './PanelText.js';

export default class PanelView {
  static ROW = '<div class="luma-dockpanel-row is-clickable" res-style="open ? \'is-open\' : \'\'" res-onclick="res.toggleCode" '
    + 'res-attr="{ \'data-extension-id\': id }">'
    + '<div class="luma-dockpanel-rowhead">'
    + UiParts.dot('dotTone', 'dotTitle')
    + '<span class="luma-dockpanel-rowname" res-prop="name" res-attr="{ title: name }"></span>'
    + '<span class="sext-row-badges" res-prop="badges" res-use="badge"></span>'
    + '<div class="luma-dockpanel-rowactions" res-onclick="res.stay">'
    + UiParts.switch('enabled', { name: 'On', title: 'Switch this site extension on or off', on: 'toggle' })
    + `<button type="button" class="luma-btn luma-btn--sm sext-more-btn" title="More actions" aria-haspopup="menu" res-onclick="res.more">${ExtIcons.MORE}</button>`
    + '</div>'
    + '</div>'
    + '<div class="luma-dockpanel-rowmeta" res-display="showSite" res-prop="site"></div>'
    + '<div class="luma-dockpanel-rowmeta sext-description" res-display="description" res-prop="description"></div>'
    + '<div class="luma-dockpanel-rowerr" res-display="error" res-prop="error" res-attr="{ title: error }"></div>'
    + '<div class="luma-dockpanel-detail" res-display="open" res-onclick="res.stay">'
    + '<div class="luma-dockpanel-formlabel" res-display="css">CSS</div>'
    + '<pre class="sext-code sext-code-css" res-display="css" res-prop="css"></pre>'
    + '<div class="luma-dockpanel-formlabel" res-display="js">JavaScript</div>'
    + '<pre class="sext-code sext-code-js" res-display="js" res-prop="js"></pre>'
    + '</div>'
    + '</div>';

  static TEMPLATES = { sextRow: PanelView.ROW };

  static STATE = { countText: '', statusText: '', site: '', stale: false, empty: false, hereLabel: '', here: [], hasOthers: false, others: [] };

  constructor(root, actions) {
    this._actions = actions;
    this._openIds = new Set();
    this._view = new ResonantView({
      templates: PanelView.TEMPLATES,
      state: { ...PanelView.STATE },
      handlers: this._handlers(),
    }).mount(root);
  }

  render(overview) {
    const active = new Set(overview.activeIds || []);
    const here = (overview.here || []).map((extension) => this._row(extension, { running: active.has(extension.id), showSite: false }));
    const others = (overview.others || []).map((extension) => this._row(extension, { running: false, showSite: true }));
    this._view.set({
      countText: PanelText.count(here.length + others.length),
      statusText: PanelText.status(overview.site, active.size),
      site: overview.site || '',
      stale: !!overview.stale,
      empty: !here.length && !others.length,
      hereLabel: PanelText.hereLabel(overview.site, here.length),
      here,
      hasOthers: others.length > 0,
      others,
    }).flush();
  }

  _handlers() {
    return {
      create: () => this._actions.create(),
      reload: () => this._actions.reload(),
      stay: (row, event) => event.stopPropagation(),
      toggle: (row) => this._actions.setEnabled(row.id, row.enabled),
      more: (row, event) => this._actions.openMenu(event.currentTarget, row),
      toggleCode: (row) => this._toggleCode(row),
    };
  }

  _toggleCode(row) {
    row.open = !row.open;
    if (row.open) this._openIds.add(row.id);
    else this._openIds.delete(row.id);
  }

  _row(extension, { running, showSite }) {
    return {
      key: extension.id,
      id: extension.id,
      name: extension.name,
      site: extension.site,
      showSite,
      description: extension.description || '',
      enabled: extension.enabled === true,
      error: extension.lastError || '',
      css: extension.css || '',
      js: extension.js || '',
      open: this._openIds.has(extension.id),
      badges: PanelView._badges(extension),
      dotTone: PanelView._dotTone(extension, running),
      dotTitle: PanelView._dotTitle(extension, running),
    };
  }

  static _badges(extension) {
    const badges = [];
    if (extension.css) badges.push({ label: 'CSS', tone: 'muted' });
    if (extension.js) badges.push({ label: 'JS', tone: 'muted' });
    return badges;
  }

  static _dotTone(extension, running) {
    if (extension.enabled && extension.lastError) return 'bad';
    return running ? 'ok' : '';
  }

  static _dotTitle(extension, running) {
    if (!extension.enabled) return 'Switched off';
    if (extension.lastError) return 'Its script reported an error';
    return running ? 'Running on this page' : 'Runs when you visit its site';
  }
}
