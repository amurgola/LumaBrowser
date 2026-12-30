class ModelArtifactDocument {
  static VIEWER_PATH = '/api/ext/models-3d/viewer/';
  static RECORD_PATH = '/api/ext/models-3d/models/';
  static AWAY = 'This 3D model cannot be shown here. It is kept on the computer that made it (open this chat there to turn it around or download it), or it was removed from the saved models.';

  static render(record) {
    const title = ModelArtifactDocument._escape(record.title);
    const id = encodeURIComponent(record.id);
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + `<title>${title}</title>\n`
      + '<style>html,body{height:100%;margin:0;background:#101114;color:#c9ccd3;font:14px system-ui,sans-serif}'
      + 'iframe{border:0;width:100%;height:100%;display:block}p{padding:24px;max-width:46ch;line-height:1.5}</style>\n'
      + '</head>\n<body>\n'
      + `<iframe id="viewer" title="${title}" src="${ModelArtifactDocument.VIEWER_PATH}?model=${id}&amp;embed=1" allow="fullscreen"></iframe>\n`
      + `<p id="away" hidden>${ModelArtifactDocument.AWAY}</p>\n`
      + `<script>fetch('${ModelArtifactDocument.RECORD_PATH}${id}').then(function (r) { if (!r.ok) throw 0; }).catch(function () {`
      + " document.getElementById('viewer').remove(); document.getElementById('away').hidden = false; });</script>\n"
      + '</body>\n</html>\n';
  }

  static _escape(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}

module.exports = ModelArtifactDocument;
