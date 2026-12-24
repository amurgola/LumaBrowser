import ByteFormatter from '../../format/ByteFormatter.js';
import ChatIcons from '../../chat/ChatIcons.js';
import ImageModal from '../../image-setup/ImageModal.js';
import UiParts from '../../templates/UiParts.js';

export default class DrafterModalMarkup {
  static AUTO = 'auto';

  static OFF = 'off';

  static MTP = 'mtp';

  static MARKUP = `
      <div class="luma-modal img-modal" role="dialog" aria-labelledby="drafterTitle">
        <div class="img-modal-header">
          <h3 class="luma-modal-title" id="drafterTitle">Drafter: <span res="label"></span></h3>
          <button class="luma-icon-btn luma-icon-btn--sq img-modal-x" data-act="close" res-onclick="res.close" aria-label="Close">${ChatIcons.x}</button>
        </div>
        <div class="img-modal-body">
          <div class="img-row-sub">A <strong>speculative drafter</strong> is a small model that proposes a block of tokens each step for this model to verify: faster replies, same output quality, about 2 to 3 GB more VRAM. Pick one from your library, run without one, or leave it on automatic (the drafter in this model's folder).</div>
          <div class="ml-contents" res="curated" res-use="drafterCurated" res-container></div>
          <div class="defaults-row">
            <label for="drafterSel">Drafter</label>
            <select id="drafterSel" res="choice" res-options="options"></select>
          </div>
          <details class="fit-note"><summary>Notes</summary>
            • A drafter must be built for this model (same tokenizer); one made for another model fails to load or drafts nothing.<br>
            • Automatic uses the drafter the scanner paired from this model's folder; without one it falls back to the built-in MTP head, if the weights carry one.<br>
            • A drafter file always wins over the MTP head; pick Built-in MTP head to run MTP instead.<br>
            • None turns speculative decoding off and keeps every file on disk; switch back any time.<br>
            • The change takes effect the next time this model loads.</details>
        </div>
        <div class="img-modal-footer">
          ${ImageModal.errorLine('fit-note')}
          ${UiParts.button({ label: 'Cancel', on: 'close', small: true, data: { act: 'close' } })}
          ${UiParts.button({
            labelVar: 'saveLabel', on: 'save', tone: 'primary', small: true, data: { act: 'save' },
            attrs: 'disabled: busy',
          })}
        </div>
      </div>`;

  static TEMPLATES = {
    drafterCurated: '<div class="defaults-row" res-attr="{ title: item.blurb }"><label res-prop="text"></label> '
      + UiParts.button({
        labelProp: 'buttonLabel', on: 'download', small: true,
        attrs: 'disabled: item.disabled, title: item.title || null, \'data-act\': item.disabled ? null : \'dl-drafter\'',
      }) + '</div>',
  };

  static curated(offer) {
    if (!offer) return [];
    const size = offer.approxBytes ? ` · ${ByteFormatter.bytes(offer.approxBytes)}` : '';
    const entry = { key: offer.id || 'offer', text: `${offer.label}${size}`, blurb: offer.blurb || '', title: offer.licenseNote || '', disabled: false, buttonLabel: 'Download' };
    if (offer.installed) return [{ ...entry, title: '', disabled: true, buttonLabel: 'In library' }];
    if (!offer.engineSupported) return [{ ...entry, title: 'Needs a llama.cpp runtime', disabled: true, buttonLabel: 'Needs llama.cpp' }];
    return [entry];
  }

  static options(model, library) {
    return [
      { value: DrafterModalMarkup.AUTO, label: `Automatic: ${DrafterModalMarkup.autoText(model)}` },
      ...(model.mtpCapable ? [{ value: DrafterModalMarkup.MTP, label: 'Built-in MTP head (no drafter file)' }] : []),
      { value: DrafterModalMarkup.OFF, label: 'None: no speculative decoding' },
      ...(library || []).map((d) => ({ value: d.path, label: DrafterModalMarkup.fileText(d) })),
    ];
  }

  static selectedValue(model) {
    const choice = model.drafterChoice || DrafterModalMarkup.AUTO;
    if (choice === 'file') return model.drafter && model.drafter[0] ? model.drafter[0].path : DrafterModalMarkup.AUTO;
    return [DrafterModalMarkup.AUTO, DrafterModalMarkup.MTP, DrafterModalMarkup.OFF].includes(choice) ? choice : DrafterModalMarkup.AUTO;
  }

  static autoText(model) {
    const auto = Array.isArray(model.drafterAuto) && model.drafterAuto[0] ? model.drafterAuto[0].name : null;
    if (auto) return auto;
    return model.mtpCapable ? 'built-in MTP head' : 'none in this folder';
  }

  static fileText(d) {
    const bits = [d.name, ByteFormatter.bytes(d.sizeBytes || 0)];
    if (d.blockSize) bits.push(`block ${d.blockSize}`);
    bits.push(DrafterModalMarkup.folderText(d.relativeDirectory));
    return bits.join(' · ');
  }

  static folderText(rel) {
    const dir = String(rel || '').trim();
    return !dir || dir === '.' ? 'models folder' : dir;
  }
}
