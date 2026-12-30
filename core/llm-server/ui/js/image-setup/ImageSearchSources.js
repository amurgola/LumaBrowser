export default class ImageSearchSources {
  static CIVITAI = 'civitai';

  static HUGGING_FACE = 'huggingface';

  static OPTIONS = Object.freeze([
    { value: ImageSearchSources.CIVITAI, label: 'CivitAI' },
    { value: ImageSearchSources.HUGGING_FACE, label: 'Hugging Face' },
  ]);

  static TABS = '<div class="luma-tabs ms-sources" role="tablist" aria-label="Where to search" res-attr="{ hidden: !sourceOffered }">'
    + ImageSearchSources.OPTIONS.map((option) => `<button type="button" role="tab" data-source="${option.value}" `
      + `res-style="source === '${option.value}' ? 'active' : ''" res-onclick="res.sourcePicked">${option.label}</button>`).join('')
    + '</div>';

  static state(source, offered) {
    return { source, sourceOffered: !!offered };
  }

  static picked(event) {
    const tab = event && event.target && event.target.closest ? event.target.closest('[data-source]') : null;
    return tab ? tab.dataset.source : null;
  }
}
