class DownloadOrigin {
  static HUGGING_FACE = 'Hugging Face';
  static CIVITAI = 'CivitAI';
  static HF_HOST = /(^|\.)huggingface\.co$/i;
  static CIVITAI_HOST = /(^|\.)civitai\.com$/i;

  static ofLink(link) {
    let parsed = null;
    try { parsed = new URL(String(link || '')); } catch (_) { return { origin: '', url: '' }; }
    if (DownloadOrigin.HF_HOST.test(parsed.hostname)) return DownloadOrigin._huggingFaceFile(parsed);
    if (DownloadOrigin.CIVITAI_HOST.test(parsed.hostname)) return { origin: DownloadOrigin.CIVITAI, url: parsed.href };
    return { origin: '', url: parsed.href };
  }

  static huggingFaceRepo(repoId) {
    const id = String(repoId || '').trim().replace(/^\/+|\/+$/g, '');
    return { origin: DownloadOrigin.HUGGING_FACE, url: id ? `https://huggingface.co/${id}` : '' };
  }

  static civitaiModel(modelId, versionId = null) {
    if (!modelId) return { origin: DownloadOrigin.CIVITAI, url: '' };
    const version = versionId ? `?modelVersionId=${encodeURIComponent(versionId)}` : '';
    return { origin: DownloadOrigin.CIVITAI, url: `https://civitai.com/models/${encodeURIComponent(modelId)}${version}` };
  }

  static _huggingFaceFile(parsed) {
    const [owner, name, marker] = parsed.pathname.split('/').filter(Boolean);
    if (owner && name && (marker === 'resolve' || marker === 'blob')) return DownloadOrigin.huggingFaceRepo(`${owner}/${name}`);
    return { origin: DownloadOrigin.HUGGING_FACE, url: parsed.href };
  }
}

module.exports = DownloadOrigin;
