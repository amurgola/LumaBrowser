class ArtifactDocumentShell {
  static PALETTE_CSS = [
    '  :root { color-scheme: dark; --art-bg: #0b1220; --art-text: #e6e9f2; --art-dim: #8a95ad; --art-quote: #b9c0d4;',
    '    --art-accent: #f59034; --art-link: #f59034; --art-rule: rgba(255,255,255,0.12); --art-cell: rgba(255,255,255,0.14);',
    '    --art-head: rgba(255,255,255,0.05); --art-inline: rgba(255,255,255,0.07); --art-code: #161a23;',
    '    --art-code-line: rgba(255,255,255,0.10); --art-shadow: 0 8px 32px rgba(0,0,0,0.4); }',
    '  @media (prefers-color-scheme: light) { :root:not([data-theme="dark"]) { color-scheme: light;',
    '    --art-bg: #eef1f6; --art-text: #172033; --art-dim: #4c5870; --art-quote: #4c5870;',
    '    --art-accent: #d66c10; --art-link: #a64f0a; --art-rule: rgba(23,32,51,0.14); --art-cell: rgba(23,32,51,0.18);',
    '    --art-head: rgba(23,32,51,0.05); --art-inline: rgba(23,32,51,0.07); --art-code: #f6f7fa;',
    '    --art-code-line: rgba(23,32,51,0.12); --art-shadow: 0 8px 24px rgba(23,32,51,0.14); } }',
  ].join('\n');

  static SCROLLBAR_CSS = [
    '  ::-webkit-scrollbar { width: 8px; height: 8px; }',
    '  ::-webkit-scrollbar-track { background: transparent; }',
    '  ::-webkit-scrollbar-thumb { background-color: rgba(245, 144, 52, 0.15); border-radius: 4px; }',
    '  ::-webkit-scrollbar-thumb:hover { background-color: rgba(245, 144, 52, 0.30); }',
    '  ::-webkit-scrollbar-corner { background: transparent; }',
    '  html { scrollbar-width: thin; scrollbar-color: rgba(245, 144, 52, 0.15) transparent; }',
  ].join('\n');

  static wrap(title, bodyHtml, { pinDark = false } = {}) {
    return `<!DOCTYPE html>
<html lang="en"${pinDark ? ' data-theme="dark"' : ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${ArtifactDocumentShell.PALETTE_CSS}
  * { box-sizing: border-box; }
  html, body { margin: 0; background: var(--art-bg); color: var(--art-text);
    font-family: -apple-system, "Segoe UI", system-ui, sans-serif;
    font-size: 15px; line-height: 1.6; }
  body { padding: 32px 28px 64px; }
  .cm-art-body, .cm-art-md, .cm-art-center { max-width: 860px; margin: 0 auto; }
  .cm-art-center { display: flex; justify-content: center; padding: 24px 0; }
  .cm-art-center svg { max-width: 100%; height: auto; }
  .cm-art-img { max-width: 100%; height: auto; border-radius: 8px;
    box-shadow: var(--art-shadow); }
  a { color: var(--art-link); }
  h1, h2, h3, h4 { line-height: 1.25; }
  hr { border: none; border-top: 1px solid var(--art-rule); margin: 24px 0; }
  blockquote { margin: 16px 0; padding: 4px 16px; border-left: 3px solid var(--art-accent);
    color: var(--art-quote); }
  table { border-collapse: collapse; margin: 16px 0; width: 100%; }
  th, td { border: 1px solid var(--art-cell); padding: 7px 12px; text-align: left; }
  th { background: var(--art-head); }
  code { font-family: ui-monospace, "Cascadia Mono", Menlo, monospace;
    background: var(--art-inline); padding: 1px 5px; border-radius: 4px; font-size: 0.9em; }
  pre.cm-art-code { background: var(--art-code); border: 1px solid var(--art-code-line);
    border-radius: 10px; padding: 18px 20px; overflow: auto; max-width: 980px;
    margin: 0 auto; }
  pre.cm-art-code code { background: none; padding: 0; font-size: 13px; line-height: 1.55; }
  .cm-art-codehead { max-width: 980px; margin: 0 auto 10px; color: var(--art-dim);
    font: 12px ui-monospace, monospace; }
${ArtifactDocumentShell.SCROLLBAR_CSS}
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
  }
}

module.exports = ArtifactDocumentShell;
