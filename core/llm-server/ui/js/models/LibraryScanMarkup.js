import ByteFormatter from '../format/ByteFormatter.js';

export default class LibraryScanMarkup {
  static SKIPPED_LIMIT = 50;

  static MARKUP = '<div class="ml-scan-head">'
    + '<button class="luma-btn luma-btn--sm ml-scan-btn" type="button" data-ml-scan="run" res="runLabel" res-attr="{ disabled: scanning }" '
    + 'res-onclick="res.run"></button>'
    + '<span class="ml-contents" res="pickers" res-use="mlScanPick" res-container></span>'
    + '<span class="ml-scan-note" res="note"></span>'
    + '</div>'
    + '<div class="ml-scan-body" res-attr="{ hidden: !bodyShown }">'
    + '<div class="ml-contents" res="body" res-use="mlScanBody" res-use-by="kind" res-container></div></div>';

  static TEMPLATES = {
    mlScanPick: '<button class="luma-btn luma-btn--sm ml-scan-btn" type="button" data-ml-scan="pick" res-onclick="res.pick">Choose a folder</button>',
    mlScanBody: '<div class="ml-scan-empty" res-prop="text"></div>',
    'mlScanBody:empty': '<div class="ml-contents"><div class="ml-scan-empty" res-prop="text"></div>'
      + '<div class="ml-contents" res-prop="skipped" res-use="mlScanSkipped" res-container></div></div>',
    'mlScanBody:results': '<div class="ml-contents"><div class="ml-scan-sub" res-prop="subText"></div>'
      + '<div class="ml-scan-list" res-prop="rows" res-use="mlScanRow" res-container></div>'
      + '<div class="ml-contents" res-prop="moreLines" res-use="mlScanMore" res-container></div>'
      + '<div class="ml-contents" res-prop="importAlls" res-use="mlScanImportAll" res-container></div>'
      + '<div class="ml-contents" res-prop="skipped" res-use="mlScanSkipped" res-container></div></div>',
    mlScanRow: '<div class="ml-scan-row" res-style="item.done ? \'is-done\' : \'\'" res-attr="{ \'data-ml-scan-row\': item.key }">'
      + '<span class="ml-scan-name" res-attr="{ title: item.path }" res-prop="name"></span>'
      + '<span class="ml-scan-meta" res-prop="meta"></span>'
      + '<span class="ml-contents" res-prop="imports" res-use="mlScanImport" res-container></span>'
      + '<span class="ml-scan-status" res-prop="status"></span></div>',
    mlScanImport: '<button class="luma-btn luma-btn--sm primary ml-scan-import" type="button" data-ml-scan="import" '
      + 'res-attr="{ \'data-idx\': item.index, disabled: item.busy }" res-prop="label" res-onclick="res.importOne"></button>',
    mlScanMore: '<div class="ml-scan-sub" res-prop="text"></div>',
    mlScanImportAll: '<button class="luma-btn luma-btn--sm ml-scan-all" type="button" data-ml-scan="import-all" '
      + 'res-attr="{ disabled: item.busy }" res-onclick="res.importAll">Import all</button>',
    mlScanSkipped: '<details class="ml-scan-sub"><summary res-prop="summary"></summary>'
      + '<div class="ml-contents" res-prop="files" res-use="mlScanSkippedFile" res-container></div></details>',
    mlScanSkippedFile: '<div res-attr="{ title: item.path }" res-prop="text"></div>',
  };

  static results(view, skipped, text) {
    const skippedFold = LibraryScanMarkup._skipped(skipped);
    if (!view.models.length) return { key: 'empty', kind: 'empty', text: text.empty, skipped: skippedFold };
    const rows = view.shown.map(LibraryScanMarkup._row);
    return {
      key: 'results',
      kind: 'results',
      subText: 'Found ' + view.bySource + '.',
      rows,
      moreLines: view.more > 0 ? [{ key: 'more', text: '...and ' + view.more + ' more. ' + text.more }] : [],
      importAlls: rows.filter((row) => !row.done).length > 1 ? [{ key: 'all', busy: false }] : [],
      skipped: skippedFold,
    };
  }

  static failure(error) {
    return { key: 'failure', kind: 'failure', text: 'Scan failed' + (error ? ': ' + error : '') + '.' };
  }

  static _row(m, index) {
    return {
      key: String(index),
      index,
      name: m.name,
      path: m.path,
      meta: m.sourceLabel + (m.archLabel ? ' · ' + m.archLabel : '') + ' · ' + ByteFormatter.gb(m.bytes),
      done: !!m.adopted,
      imports: m.adopted ? [] : [{ key: 'import', index, label: 'Import', busy: false }],
      status: m.adopted ? 'Already in your models folder' : '',
    };
  }

  static _skipped(skipped) {
    if (!skipped.length) return [];
    return [{
      key: 'skipped',
      summary: skipped.length + ' other file' + (skipped.length === 1 ? '' : 's') + ' found that cannot be linked',
      files: skipped.slice(0, LibraryScanMarkup.SKIPPED_LIMIT).map((m, index) => ({
        key: String(index), path: m.path, text: m.name + ' (' + (m.archLabel || '') + '): ' + (m.reason || ''),
      })),
    }];
  }
}
