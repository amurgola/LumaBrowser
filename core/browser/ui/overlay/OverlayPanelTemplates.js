import OverlayMenuTemplates from './OverlayMenuTemplates.js';

export default class OverlayPanelTemplates {
  static PICK = OverlayMenuTemplates.PICK;

  static TIP = OverlayMenuTemplates.TIP;

  static DOWNLOAD_ACTION = `<button class="bd-dl-act" ${OverlayPanelTemplates.PICK} ${OverlayPanelTemplates.TIP} res-style="cls" res-prop="label" `
    + 'res-attr="{ \'data-bd-action\': action, \'data-bd-id\': id, \'aria-description\': title || null }"></button>';

  static DOWNLOAD_TITLE = '<div class="bd-dl-title"><span>Downloads</span>'
    + '<span class="bd-slot" res-prop="actions" res-use="downloadAction"></span></div>';

  static DOWNLOAD = '<div class="bd-dl-row" res-style="state">'
    + '<span class="bd-dl-main"><span class="bd-dl-name" res-prop="name" res-attr="{ \'aria-description\': path || null }" '
    + 'res-onmouseenter="res.tipPath" res-onmouseleave="res.tipEnd"></span>'
    + '<span class="bd-dl-status" res-prop="status"></span>'
    + '<span class="bd-dl-bar" res-display="running" res-style="indeterminate ? \'indeterminate\' : \'\'">'
    + '<span class="bd-dl-fill" res-attr="{ style: barStyle }"></span></span></span>'
    + '<span class="bd-dl-actions" res-prop="actions" res-use="downloadAction"></span></div>';

  static NOTE = '<div class="bd-folder-menu-empty" res-prop="label"></div>';

  static DOWNLOADS = '<div class="bd-context-menu bd-dl-menu" res-prop="rows" res-use="menuRow" res-use-by="kind"></div>';

  static MINIMISE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  static DOCK_CLEAR = `<button class="luma-btn ghost luma-btn--sm notif-drawer-clear" ${OverlayPanelTemplates.PICK} `
    + 'res-attr="{ \'data-bd-action\': action }">Clear</button>';

  static DOCK_MINIMISE = `<button class="notif-drawer-min" ${OverlayPanelTemplates.PICK} res-attr="{ 'data-bd-action': action }" `
    + `res-onmouseenter="res.tipFixed" res-onmouseleave="res.tipEnd" aria-label="Minimise">${OverlayPanelTemplates.MINIMISE_SVG}</button>`;

  static DOCK_ACTION = `<button class="luma-btn luma-btn--sm notif-row-action" ${OverlayPanelTemplates.PICK} res-prop="label" `
    + 'res-attr="{ \'data-bd-action\': action, \'data-bd-id\': id }"></button>';

  static DOCK_ENTRY = '<div class="notif-row" res-style="cls + (active ? \' bd-active\' : \'\')" res-attr="{ \'data-bd-index\': index }">'
    + '<div class="notif-row-text" res-prop="message" res-onmouseenter="res.tipMessage" res-onmouseleave="res.tipEnd"></div>'
    + '<time class="notif-row-time" res-prop="time"></time>'
    + '<span class="bd-slot" res-prop="actions" res-use="dockAction"></span></div>';

  static DOCK_EARLIER = '<div class="notif-earlier">Earlier</div>';

  static DOCK_EMPTY = '<div class="notif-empty">Alerts from tabs, models and add-ons collect here.</div>';

  static DOCK = '<div class="notif-drawer" role="dialog" aria-label="Notifications" res-attr="{ style: cap }">'
    + '<div class="notif-drawer-head"><span class="notif-drawer-title">Notifications</span>'
    + '<span class="bd-slot" res-prop="head" res-use="dockHead" res-use-by="action"></span></div>'
    + '<div class="notif-drawer-list" res-prop="rows" res-use="dockRow" res-use-by="kind" res-empty="dockEmpty"></div></div>';

  static TEMPLATES = {
    'surface:downloads': OverlayPanelTemplates.DOWNLOADS,
    'menuRow:dlTitle': OverlayPanelTemplates.DOWNLOAD_TITLE,
    'menuRow:download': OverlayPanelTemplates.DOWNLOAD,
    'menuRow:note': OverlayPanelTemplates.NOTE,
    downloadAction: OverlayPanelTemplates.DOWNLOAD_ACTION,
    'surface:dock': OverlayPanelTemplates.DOCK,
    dockHead: OverlayPanelTemplates.DOCK_CLEAR,
    'dockHead:notif-minimise': OverlayPanelTemplates.DOCK_MINIMISE,
    dockRow: OverlayPanelTemplates.DOCK_ENTRY,
    'dockRow:earlier': OverlayPanelTemplates.DOCK_EARLIER,
    dockEmpty: OverlayPanelTemplates.DOCK_EMPTY,
    dockAction: OverlayPanelTemplates.DOCK_ACTION,
  };
}
