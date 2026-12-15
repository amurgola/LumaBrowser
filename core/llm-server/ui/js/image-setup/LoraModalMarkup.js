import ByteFormatter from '../format/ByteFormatter.js';
import ChatIcons from '../chat/ChatIcons.js';
import ImageModal from './ImageModal.js';

export default class LoraModalMarkup {
  static MARKUP = `
      <div class="luma-modal img-modal" role="dialog" aria-labelledby="loraTitle">
        <div class="img-modal-header">
          <h3 class="luma-modal-title" id="loraTitle">LoRAs / speed: <span res="label"></span></h3>
          <button class="luma-icon-btn luma-icon-btn--sq img-modal-x" data-act="close" res-onclick="res.close" aria-label="Close">${ChatIcons.x}</button>
        </div>
        <div class="img-modal-body">
          <div class="img-row-sub">Attach any number of LoRAs: styles, characters and concepts stack, each at its own weight. An <strong>acceleration LoRA</strong> (DMD2 / SDXL-Lightning / Hyper / MiniMax-H3 Turbo) runs this model in ~8 steps at cfg&nbsp;1 with the speed preset below.</div>
          <div class="lora-curated" res="curated" res-use="loraCurated" res-container></div>
          <div class="luma-section-label">Attached</div>
          <div class="lora-attached" res="attached" res-use="loraRow" res-empty="loraNone" res-container></div>
          <div class="defaults-row">
            <label for="loraAdd">Add a LoRA</label>
            <select id="loraAdd" res="addValue" res-options="addOptions" res-onchange="res.addPicked"></select>
          </div>
          <div class="lora-add-actions">
            <button class="luma-btn luma-btn--sm" data-act="import-lora" res-onclick="res.importLora">Import a file…</button>
            <button class="luma-btn luma-btn--sm" data-act="browse-civitai" res-onclick="res.browseCivitai">Browse CivitAI</button>
          </div>
          <label class="luma-check defaults-toggle">
            <input type="checkbox" id="loraPreset" res="preset"/>
            <span>Apply distilled speed preset (8 steps, cfg&nbsp;1, euler). Enable for DMD2 / Lightning / Hyper / MiniMax-H3 Turbo LoRAs.</span>
          </label>
          <details class="fit-note"><summary>Notes</summary>
            • A LoRA's name is its filename without <code>.safetensors</code>.<br>
            • A LoRA with trigger words only takes effect when the prompt carries them.<br>
            • Stacked LoRAs add up: when the picture breaks, lower the weights (0.6 to 0.8 each is a common start).<br>
            • 4-step LoRAs exist too: after applying, lower steps to 4 in the model's defaults if needed.<br>
            • For an <em>LCM</em> LoRA use cfg ~1.5 and the lcm sampler instead.<br>
            • MiniMax-H3 Turbo: keep weight 1.0; 6 to 8 steps is the sweet spot (4 works but softer). It was trained against the <em>full</em> H3 checkpoint: on the pruned quant some of its layers are skipped and quality drops.<br>
            • Removing every LoRA and saving detaches them all.<br>
            • Saving reloads this model's server on the next generation so the LoRAs take effect.</details>
        </div>
        <div class="img-modal-footer">
          ${ImageModal.errorLine('fit-note')}
          <button class="luma-btn luma-btn--sm" data-act="close" res-onclick="res.close">Cancel</button>
          <button class="luma-btn primary luma-btn--sm" data-act="save" res="saveLabel" res-attr="{ disabled: busy }" res-onclick="res.save"></button>
        </div>
      </div>`;

  static ROW = '<div class="lora-item"><div class="defaults-row lora-row">'
    + '<label res-attr="{ title: item.title }"><span res-prop="title"></span><span res-prop="chips" res-use="loraChip" res-container></span></label>'
    + '<input type="number" class="lora-weight" min="0" max="2" step="0.05" style="max-width:7rem" title="Weight" '
    + 'res-attr="{ value: item.weightText, \'aria-label\': item.weightLabel }" res-onchange="res.weightChanged"/>'
    + '<button class="luma-btn luma-btn--sm" data-act="remove-lora" res-onclick="res.removeLora">Remove</button>'
    + '</div><div res-prop="notes" res-use="loraNote" res-container></div></div>';

  static TEMPLATES = {
    loraRow: LoraModalMarkup.ROW,
    loraChip: '<span> <span class="luma-chip" res-prop="text"></span></span>',
    loraNote: '<div class="img-row-sub lora-base-note" res-prop="text" res-style="item.warn ? \'bad\' : \'\'"></div>',
    loraNone: '<div class="img-row-sub lora-none">No LoRA attached. Add one below.</div>',
    loraCurated: '<div class="defaults-row" res-attr="{ title: item.blurb }"><label res-prop="text"></label>'
      + '<button class="luma-btn luma-btn--sm" data-act="dl-curated" res-prop="buttonLabel" '
      + 'res-attr="{ \'data-lora-id\': item.key, disabled: item.disabled }" res-onclick="res.curatedClick"></button></div>',
  };

  static addOptions(groups) {
    const options = (loras) => loras.map((lora) => LoraModalMarkup._option(lora));
    const filled = groups.filter((group) => group.loras.length);
    const blank = { value: '', label: filled.length ? 'Choose from your library…' : 'Nothing left to add' };
    const body = filled.length === 1 && !filled[0].label
      ? options(filled[0].loras)
      : filled.map((group) => ({ label: group.label, options: options(group.loras) }));
    return [blank, ...body];
  }

  static _option(lora) {
    const base = lora.base && lora.base.label ? ` · ${lora.base.label}` : '';
    return { value: lora.name, label: `${lora.label || lora.name} · ${ByteFormatter.bytes(lora.bytes || 0)}${base}` };
  }
}
