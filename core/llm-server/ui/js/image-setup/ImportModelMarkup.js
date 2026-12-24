import ChatIcons from '../chat/ChatIcons.js';
import ImageModal from './ImageModal.js';
import UiParts from '../templates/UiParts.js';

export default class ImportModelMarkup {
  static BASES = [
    { value: 'sdxl', label: 'SDXL: for SDXL fine-tunes (Pony, Juggernaut, RealVis…)' },
    { value: 'sd-1-5', label: 'SD 1.5: for older fine-tunes' },
    { value: 'flux', label: 'Flux: for Flux fine-tunes (GGUF UNet only)' },
    { value: 'qwen-image-edit', label: 'Qwen-Image-Edit: edit model / all-in-one (e.g. Rapid AIO)' },
    { value: 'qwen-image-2-1', label: 'Qwen-Image 2.1: generate + edit (GGUF, reuses the installed 2.1 encoder + VAE)' },
    { value: 'anima', label: 'Anima (CircleStone Cosmos): split UNet only, NOT for SDXL anime checkpoints' },
  ];

  static MARKUP = `
      <div class="luma-modal img-modal" role="dialog" aria-labelledby="imgImportTitle">
        <div class="img-modal-header">
          <h3 class="luma-modal-title" id="imgImportTitle">Import custom image model</h3>
          <button class="luma-icon-btn luma-icon-btn--sq img-modal-x" data-act="close" res-onclick="res.close" aria-label="Close">${ChatIcons.x}</button>
        </div>
        <div class="img-modal-body">
          <div class="defaults-row">
            <label for="impName">Display name</label>
            <input type="text" id="impName" res="name" placeholder="e.g. Pony Diffusion V6 XL" autocomplete="off"/>
          </div>
          <div class="defaults-row">
            <label for="impBase">Base architecture</label>
            <select id="impBase" res="baseType" res-options="baseOptions" res-onchange="res.baseChanged"></select>
          </div>
          <div class="defaults-row" id="impStyleRow" res-display="styleOptions.length">
            <label for="impStyle">Prompt style</label>
            <select id="impStyle" res="promptStyle" res-options="styleOptions"></select>
          </div>
          <div class="img-row-sub" id="impStyleNote" res-display="styleOptions.length">Teaches the chat AI how to write prompts for this model (booru tags vs natural language) and sets a sensible default negative prompt.</div>
          <details class="fit-note" id="impQwenNote" res-display="baseType === 'qwen-image-edit'">
            <summary>About Qwen-Image-Edit checkpoints</summary>
            Qwen-Image-Edit checkpoints (incl. Rapid AIO) load as a diffusion model + the
            VAE / Qwen2.5-VL text encoder / mmproj reused from your installed
            <strong>Qwen-Image-Edit 2509</strong> (install it first). Large FP8 checkpoints are
            quantized to q4_K on load so they fit: the first load takes a few minutes, then it's fast.
          </details>
          <details class="fit-note" id="impAnimaNote" res-display="baseType === 'anima'">
            <summary>About Anima checkpoints</summary>
            This is <strong>only</strong> for CircleStone Labs <strong>Anima</strong> (the
            Cosmos-Predict2 model): a split model where you pick the diffusion
            <strong>.safetensors</strong> only (the UNet), and its Qwen-Image VAE + Qwen3 text
            encoder are reused from your installed Anima (download it once from the catalog first).
            <br><br>
            Despite the name, an <em>anime</em> SDXL/Pony/Illustrious checkpoint (even one with
            "anima" in its filename) is <strong>not</strong> this: those bake in their own VAE,
            so import them as <strong>SDXL</strong> instead.
          </details>
          <div class="img-modal-tabs luma-tabs">
            <button type="button" data-tab="url" res-style="tab === 'url' ? 'active' : ''" res-onclick="res.setTab">From URL</button>
            <button type="button" data-tab="file" res-style="tab === 'file' ? 'active' : ''" res-onclick="res.setTab">From local file</button>
          </div>
          <div class="img-modal-tab-body" data-tab="url" res-display="tab === 'url'">
            <div class="defaults-row">
              <label for="impUrl">Direct file URL</label>
              <input type="url" id="impUrl" res="url" placeholder="https://huggingface.co/.../resolve/main/model.safetensors" autocomplete="off"/>
            </div>
            <details class="fit-note"><summary>Two ways to paste</summary>
              - A <strong>model page</strong> URL like <code>https://huggingface.co/circlestone-labs/Anima</code>: the newest base + its VAE / text-encoder download automatically (display name &amp; base architecture are detected).<br>
              - A <strong>direct file</strong> URL (<code>/resolve/main/…</code>, not <code>/blob/main/…</code>) ending in .safetensors / .ckpt / .gguf: fill in the display name &amp; base architecture above.</details>
          </div>
          <div class="img-modal-tab-body" data-tab="file" res-display="tab === 'file'">
            <div class="defaults-row">
              <label>Local file</label>
              <span class="img-file-display"><span class="img-file-name" res="fileName" res-attr="{ title: filePath }"></span></span>
              ${UiParts.button({ label: 'Pick file…', on: 'pickFile', small: true, data: { act: 'pick-file' } })}
            </div>
            <details class="fit-note"><summary>More info</summary>The file will be copied into the models directory so the original location can be safely deleted.</details>
          </div>
        </div>
        <div class="img-modal-footer">
          ${ImageModal.errorLine('fit-note')}
          ${UiParts.button({ label: 'Cancel', on: 'close', small: true, data: { act: 'close' } })}
          ${UiParts.button({
            labelVar: 'submitLabel', on: 'submit', tone: 'primary', small: true, data: { act: 'submit' },
            attrs: 'disabled: busy',
          })}
        </div>
      </div>
    `;
}
