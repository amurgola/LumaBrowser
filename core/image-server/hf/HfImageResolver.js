const HfHubClient = require('../../llm-server/models/HfHubClient');
const HfRepoSiblings = require('../ipc/HfRepoSiblings');
const ImportedEntryBuilder = require('../ipc/ImportedEntryBuilder');
const ImageModelCatalog = require('../models/ImageModelCatalog');
const HfImageBaseMap = require('./HfImageBaseMap');
const HfImageFiles = require('./HfImageFiles');
const HfImageHub = require('./HfImageHub');

class HfImageResolver {
  static NO_CHECKPOINT = 'This repo has no single checkpoint file (.safetensors or .gguf) to install. A diffusers folder layout cannot be installed here.';

  static IN_CATALOG = (label) => `This file is the catalog model "${label}". Install it from the catalog, so the files it needs come with it.`;

  constructor({ hub = HfImageHub, listing = HfRepoSiblings.fetchListing, catalog = new ImageModelCatalog(), now = () => new Date() } = {}) {
    this._hub = hub;
    this._listing = listing;
    this._catalog = catalog;
    this._now = now;
  }

  async read(repoId) {
    const id = HfHubClient.requireRepoId(repoId);
    const [info, listing] = await Promise.all([this._hub.info(id), this._listing(id)]);
    return { info, listing };
  }

  variants({ info, listing }, { sized = true } = {}) {
    const checkpoints = HfImageFiles.checkpoints(listing && listing.files, { sized });
    const base = HfImageBaseMap.resolve(info);
    const rows = this.catalogRows(info.repoId);
    const variants = checkpoints.map((checkpoint) => HfImageResolver.verdict(checkpoint, { info, listing, base, rows, alone: checkpoints.length === 1 }));
    return { base, variants, recommended: HfImageResolver._recommended(variants) };
  }

  catalogRows(repoId) {
    const wanted = String(repoId || '').toLowerCase();
    return this._catalog.list().filter((row) => {
      const diffusion = row && row.files && row.files.diffusion;
      return !!diffusion && String(diffusion.repo || '').toLowerCase() === wanted;
    });
  }

  async resolve({ repoId, file = null } = {}) {
    const read = await this.read(repoId);
    const { variants, recommended } = this.variants(read);
    if (!variants.length) return { error: HfImageResolver.NO_CHECKPOINT };
    const variant = file ? variants.find((candidate) => candidate.path === file) : variants[recommended];
    if (!variant) return { error: `"${file}" is not a checkpoint file of ${read.info.repoId}.` };
    if (variant.catalog) return { error: HfImageResolver.IN_CATALOG(variant.catalog.label) };
    if (!variant.installable) return { error: variant.reason };
    const built = HfImageResolver._build(variant, read.info, read.listing);
    built.entry.licenseNote = HfImageResolver.licenseNote(read.info) || built.entry.licenseNote;
    built.entry.huggingface = HfImageResolver.origin(variant, read.info, read.listing, this._now());
    return { entry: built.entry, expectations: HfImageResolver.expectations(variant) };
  }

  static verdict(checkpoint, { info, listing, base, rows, alone }) {
    const variant = { ...checkpoint, label: alone ? info.name : checkpoint.stem, installable: false, reason: null, catalog: null, baseType: null, profile: null, kind: null, defaults: null };
    const catalog = HfImageResolver._catalogMatch(checkpoint, rows);
    if (catalog) return { ...variant, installable: true, catalog, kind: catalog.kind };
    if (!base.supported) return { ...variant, reason: base.note };
    const built = HfImageResolver._build(variant, info, listing, base);
    if (built.error) return { ...variant, reason: built.error };
    return { ...variant, installable: true, baseType: base.baseType, profile: base.profile, kind: built.entry.kind, defaults: built.entry.defaults };
  }

  static expectations(variant) {
    return {
      ...(variant.bytes > 0 ? { expectedSize: variant.bytes } : {}),
      ...(variant.sha256 ? { expectedSha256: variant.sha256 } : {}),
    };
  }

  static origin(variant, info, listing, now = new Date()) {
    return {
      repoId: info.repoId,
      file: variant.path,
      revision: HfImageResolver._revision(listing),
      sha256: variant.sha256,
      pageUrl: HfImageResolver.pageUrl(info.repoId),
      fetchedAt: now.toISOString(),
    };
  }

  static licenseNote(info) {
    return info && info.license ? `Licence on Hugging Face: ${info.license}. The model card has its terms.` : null;
  }

  static pageUrl(repoId) {
    return `${HfHubClient.BASE}/${repoId}`;
  }

  static _recommended(variants) {
    const curated = variants.findIndex((variant) => variant.catalog && variant.catalog.preferred);
    if (curated >= 0) return curated;
    const installable = variants.filter((variant) => variant.installable);
    const pool = installable.length ? installable : variants;
    return pool.length ? variants.indexOf(pool[HfImageFiles.recommended(pool)]) : 0;
  }

  static _catalogMatch(checkpoint, rows) {
    for (const row of rows) {
      const diffusion = row.files.diffusion;
      const quant = (Array.isArray(diffusion.quants) ? diffusion.quants : []).find((candidate) => candidate && candidate.file === checkpoint.file);
      const model = { id: row.id, label: row.label, kind: row.kind || null, licenseNote: row.licenseNote || null };
      if (quant) return { ...model, quant: quant.id, preferred: !!quant.default };
      if (diffusion.file === checkpoint.file) return { ...model, quant: null, preferred: true };
    }
    return null;
  }

  static _build(variant, info, listing, base = HfImageBaseMap.resolve(info)) {
    const built = ImportedEntryBuilder.build({
      name: variant.label,
      url: HfHubClient.resolveUrl(info.repoId, variant.path, HfImageResolver._revision(listing)),
      baseType: base.baseType,
      kind: base.kind,
      promptStyle: base.profile || undefined,
      fileName: variant.file,
      defaults: base.recipe || undefined,
      ...(variant.bytes > 0 ? { approxBytes: variant.bytes } : {}),
    });
    if (built.error) return built;
    built.entry.family = base.family || built.entry.family;
    return built;
  }

  static _revision(listing) {
    const revision = listing && listing.revision;
    return (revision && revision.sha) || HfHubClient.DEFAULT_REVISION;
  }
}

module.exports = HfImageResolver;
