const HfHubClient = require('../../llm-server/models/HfHubClient');
const HfModelSearch = require('../../llm-server/models/HfModelSearch');

class HfImageHub {
  static PIPELINES = Object.freeze({ generate: 'text-to-image', edit: 'image-to-image' });

  static DEFAULT_KIND = 'generate';

  static FIELDS = Object.freeze(['downloads', 'likes', 'lastModified', 'createdAt', 'gated', 'gguf', 'pipeline_tag', 'tags', 'trendingScore', 'siblings']);

  static async search({ query = '', kind = HfImageHub.DEFAULT_KIND, sort, limit = 30, days = 0, signal, now = Date.now } = {}) {
    const recentDays = HfModelSearch.windowDays(days);
    const pageSize = recentDays ? HfModelSearch.WINDOW_LIMIT : Math.max(1, Math.min(HfModelSearch.WINDOW_LIMIT, limit));
    const params = HfImageHub._listParams({ query, kind, sort, limit: pageSize });
    const rows = await HfHubClient.get(`${HfHubClient.BASE}/api/models?${params.toString()}`, { signal });
    const repos = (Array.isArray(rows) ? rows : []).map(HfImageHub.repo).filter((repo) => repo.repoId);
    return recentDays ? HfModelSearch.publishedWithin(repos, recentDays, now()) : repos;
  }

  static async info(repoId, { signal } = {}) {
    const id = HfHubClient.requireRepoId(repoId);
    return HfImageHub.repo(await HfHubClient.get(`${HfHubClient.BASE}/api/models/${id}`, { signal, attempts: 2 }));
  }

  static pipelineOf(kind) {
    return HfImageHub.PIPELINES[kind] || HfImageHub.PIPELINES[HfImageHub.DEFAULT_KIND];
  }

  static repo(row) {
    const source = row && typeof row === 'object' ? row : {};
    const repoId = source.id || source.modelId || '';
    const { author, name } = HfHubClient.splitRepoId(repoId);
    const tags = (Array.isArray(source.tags) ? source.tags : []).filter((tag) => typeof tag === 'string');
    const gguf = source.gguf && typeof source.gguf === 'object' ? source.gguf : null;
    const license = tags.find((tag) => tag.startsWith('license:'));
    return {
      repoId,
      author,
      name: name || repoId,
      downloads: Number(source.downloads) || 0,
      likes: Number(source.likes) || 0,
      updatedAt: source.lastModified || source.createdAt || null,
      createdAt: source.createdAt || null,
      gated: !!source.gated,
      pipelineTag: typeof source.pipeline_tag === 'string' ? source.pipeline_tag : null,
      tags,
      architecture: gguf && typeof gguf.architecture === 'string' ? gguf.architecture : null,
      license: license ? license.slice('license:'.length) : null,
      files: HfImageHub._files(source.siblings),
    };
  }

  static _files(siblings) {
    if (!Array.isArray(siblings)) return null;
    return siblings.filter((sibling) => sibling && typeof sibling.rfilename === 'string').map((sibling) => ({ path: sibling.rfilename }));
  }

  static _listParams({ query, kind, sort, limit }) {
    const params = new URLSearchParams({
      pipeline_tag: HfImageHub.pipelineOf(kind),
      sort: HfModelSearch.sortField(sort),
      direction: '-1',
      limit: String(limit),
    });
    const search = String(query || '').trim();
    if (search) params.set('search', search);
    for (const field of HfImageHub.FIELDS) params.append('expand[]', field);
    return params;
  }
}

module.exports = HfImageHub;
