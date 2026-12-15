export default class FaviconTemplates {
  static FOLDER_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" fill="currentColor"/></svg>';

  static FOLDER_ICON = `<span class="bookmark-favicon bd-fallback">${FaviconTemplates.FOLDER_SVG}</span>`;

  static ICON = '<img class="bookmark-favicon" alt="" res-display="iconSrc" res-attr="{ src: iconSrc || null }" res-onerror="res.iconFailed">'
    + '<span class="bookmark-favicon bd-fallback" res-display="!iconSrc && letter" res-prop="letter"></span>';

  static errorHandler(favicons, redraw) {
    return (row) => { if (favicons.markBroken(row.iconSrc)) redraw(); };
  }
}
