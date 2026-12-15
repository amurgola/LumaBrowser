import ImageModal from './ImageModal.js';

export default class CivitaiModalMarkup {
  static MARKUP = `
      <div class="luma-modal ms-modal img-civ-modal" role="dialog" aria-labelledby="imgCivTitle">
        <div class="ms-head">
          <div class="ms-title luma-modal-title" id="imgCivTitle">Browse CivitAI <span class="ms-sub" res="subtitle"></span></div>
          <button class="luma-icon-btn luma-icon-btn--sq ms-x" data-act="close" res-onclick="res.close" title="Close" aria-label="Close">✕</button>
        </div>
        <div class="ms-body">
          <div class="ms-left">
            <div class="ms-search-bar">
              <input class="ms-search-in" id="civQuery" type="text" res="query" res-oninput="res.queryTyped" res-onkeydown="res.queryKey" placeholder="Search models, or paste a CivitAI URL…" autocomplete="off" spellcheck="false"/>
              <select class="ms-sort" id="civSort" title="Order results by" res="sort" res-options="sortOptions" res-onchange="res.refilter"></select>
            </div>
            <div class="ms-search-bar ms-toggles">
              <select class="ms-sort" id="civType" title="Asset type" res="type" res-options="typeOptions" res-onchange="res.typePicked"></select>
              <select class="ms-sort" id="civBase" title="Base model" res="base" res-options="baseOptions" res-onchange="res.refilter"></select>
              <label class="ms-mlx-toggle" title="Include adult-rated models and sample images"><input type="checkbox" id="civNsfw" res="nsfw" res-onchange="res.nsfwChanged"/> Adult</label>
            </div>
            <div class="ms-status" data-civ="status" res="status"></div>
            ${ImageModal.errorLine('ms-status ms-error', 'div')}
            <div class="ms-results" data-civ="results" res="rows" res-use="civRow" res-container></div>
            <div class="ms-more" data-civ="more" res-display="moreShown"><button class="luma-btn luma-btn--sm" data-act="more" res-onclick="res.more">Load more</button></div>
            <details class="ms-key">
              <summary>CivitAI API key <span class="ms-dim" data-civ="key-state" res="keyState"></span></summary>
              <div class="ms-search-bar ms-key-row">
                <input class="ms-search-in" id="civToken" type="password" res="token" placeholder="Paste an API key from civitai.com/user/account" autocomplete="off"/>
                <button class="luma-btn luma-btn--sm" data-act="save-key" res-onclick="res.saveKey">Save</button>
                <button class="luma-btn luma-btn--sm" data-act="clear-key" res-onclick="res.clearKey">Clear</button>
              </div>
              <div class="ms-dim ms-key-note">Only needed for early-access or login-gated downloads. The key stays on this machine and is sent to civitai.com only.</div>
            </details>
          </div>
          <div class="ms-right" data-civ="detail" res="pane" res-use="civPane" res-use-by="kind" res-container></div>
        </div>
      </div>
    `;

  static ROW = '<button type="button" class="ms-row ms-row-civ" res-style="item.selected ? \'sel\' : \'\'" '
    + 'res-attr="{ \'data-civ-model\': item.modelId }" res-onclick="res.pickRow" res-onmouseover="res.hoverRow">'
    + '<img class="ms-thumb" alt="" loading="lazy" res-display="item.thumbUrl" res-attr="{ src: item.thumbUrl || null }"/>'
    + '<div class="ms-thumb ms-thumb--empty" res-display="!item.thumbUrl"></div>'
    + '<div class="ms-row-main">'
    + '<div class="ms-row-id"><span res-prop="name"></span><span res-prop="tags" res-use="civTag" res-container></span></div>'
    + '<div class="ms-row-facts"><span class="ms-badge" res-display="item.hasDot" res-style="item.dotGreen ? \'green\' : \'\'" '
    + 'res-attr="{ title: item.dotTitle }"></span><span res-prop="facts"></span></div>'
    + '<div class="ms-row-stats"><span res-prop="downloads"></span><span res-prop="likes"></span></div>'
    + '</div></button>';

  static PANE = '<div class="ms-detail"><div class="ms-detail-head">'
    + '<div class="ms-detail-id"><span res-prop="name"></span> <button class="ms-open-hf" title="Open on CivitAI" '
    + 'res-attr="{ \'data-href\': item.pageUrl }" res-onclick="res.openLink">↗</button></div>'
    + '<div class="ms-facts" res-prop="facts" res-use="civFact" res-container></div></div>'
    + '<div res-prop="sampleStrips" res-use="civSamples" res-container></div>'
    + '<div class="ms-quants"><div class="luma-section-label ms-quants-title">Version</div><div class="ms-quant-pick">'
    + '<select class="ms-quant-select img-civ-version" res-prop="versionValue" res-options="versionOptions" '
    + 'res-attr="{ \'data-civ-model\': item.modelId }" res-onchange="res.pickVersion"></select>'
    + '<span class="ms-quant-badge"><span class="ms-badge" res-style="item.installable ? \'green\' : \'red\'"></span>'
    + '<span class="ms-quant-fitlabel" res-prop="verdict"></span></span></div></div>'
    + '<div class="ms-dl" res-prop="bars" res-use="civBar" res-container></div>'
    + '<div res-prop="lines" res-use="civLine" res-container></div>'
    + '<div class="ms-card"><div class="luma-section-label ms-card-title">Model page</div>'
    + '<div class="ms-card-md" res-prop="pageHtml" res-html res-onclick="res.pageClick"></div></div></div>';

  static BAR = '<div><div class="ms-dl-row"><div class="ms-dl-info"><b res-prop="fileName"></b><span res-prop="sizeText"></span>'
    + '<span res-prop="settings" res-use="civSetting" res-container></span></div>'
    + '<button class="luma-btn primary ms-dl-go" type="button" data-act="install" res-prop="label" res-onclick="res.install" '
    + 'res-attr="{ disabled: item.disabled, \'data-kind\': item.kind || null, \'data-model\': item.modelId, '
    + '\'data-version\': item.versionId, \'data-file\': item.fileId || null }"></button></div>'
    + '<div class="ms-dim ms-civ-line" res-prop="note"></div></div>';

  static TEMPLATES = {
    civRow: CivitaiModalMarkup.ROW,
    civTag: '<span> <span class="ms-gated" res-prop="text" res-attr="{ title: item.title || null }"></span></span>',
    civPane: '<div class="ms-detail ms-empty-detail">'
      + 'Search CivitAI on the left, or paste a model page URL, then pick a model to see its page, versions and install it.</div>',
    'civPane:loading': '<div class="ms-detail"><div class="ms-loading">Loading model page…</div></div>',
    'civPane:error': '<div class="ms-detail"><div class="ms-bad" res-prop="text"></div></div>',
    'civPane:ready': CivitaiModalMarkup.PANE,
    civFact: '<span class="luma-chip ms-fact" res-prop="text"></span>',
    civSamples: '<div><div class="ms-samples" res-prop="images" res-use="civSample" res-container></div></div>',
    civSample: '<img class="ms-sample" alt="" loading="lazy" res-attr="{ src: item.url }"/>',
    civBar: CivitaiModalMarkup.BAR,
    civSetting: '<span> <span class="ms-dim" res-prop="text"></span></span>',
    civLine: '<div class="ms-dim ms-civ-line" res-prop="text"></div>',
  };
}
