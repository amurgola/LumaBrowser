const HfImageResolver = require('./HfImageResolver');

class HfImageSearchView {
  static ADD_ON_TAGS = new Set(['lora', 'template:diffusion-lora', 'controlnet', 'textual_inversion', 'ip-adapter', 'adapter', 'text-encoder']);

  static ADD_ON_NAME = /(^|[^a-z])(vae|lora|controlnet|mmproj)([^a-z]|$)|text[-_ ]?encoder/i;

  static ADD_ON_BASE = 'base_model:adapter:';

  static ADULT_TAG = 'not-for-all-audiences';

  static isModelRepo(repo) {
    const tags = ((repo && repo.tags) || []).map((tag) => String(tag).toLowerCase());
    if (HfImageSearchView.ADD_ON_NAME.test(String((repo && repo.name) || ''))) return false;
    return !tags.some((tag) => HfImageSearchView.ADD_ON_TAGS.has(tag) || tag.startsWith(HfImageSearchView.ADD_ON_BASE));
  }

  static row(repo, { base, catalogRow = null, variants = null }) {
    const installable = variants ? variants.some((variant) => variant.installable) : (!!catalogRow || base.supported);
    return {
      repoId: repo.repoId,
      name: repo.name,
      author: repo.author,
      downloads: repo.downloads,
      likes: repo.likes,
      gated: repo.gated,
      adult: repo.tags.some((tag) => String(tag).toLowerCase() === HfImageSearchView.ADULT_TAG),
      updatedAt: repo.updatedAt,
      baseModel: base.baseModel,
      catalogId: catalogRow ? catalogRow.id : null,
      installable,
      note: HfImageSearchView._note({ base, catalogRow, variants, installable }),
      pageUrl: HfImageResolver.pageUrl(repo.repoId),
    };
  }

  static _note({ base, catalogRow, variants, installable }) {
    if (catalogRow && installable) return `The catalog model ${catalogRow.label} comes from this repo.`;
    if (installable) return null;
    if (!base.supported) return base.note;
    return variants && variants.length ? variants[0].reason : HfImageResolver.NO_CHECKPOINT;
  }

  static detail({ row, info, variants, recommended, readme }) {
    return {
      ...row,
      variants,
      recommended,
      licenseNote: HfImageResolver.licenseNote(info),
      readme: readme || null,
    };
  }
}

module.exports = HfImageSearchView;
