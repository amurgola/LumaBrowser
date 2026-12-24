const HfHubClient = require('./HfHubClient');

class HfModelSearch {
  static SORTS = Object.freeze({ trending: 'trendingScore', downloads: 'downloads', likes: 'likes', lastModified: 'lastModified' });

  static DEFAULT_SORT = 'trending';

  static MAX_LIMIT = 100;

  static WINDOW_LIMIT = 1000;

  static DAY_MS = 24 * 60 * 60 * 1000;

  static GGUF_FIELDS = Object.freeze(['downloads', 'likes', 'lastModified', 'createdAt', 'gated', 'gguf', 'pipeline_tag', 'trendingScore']);

  static async search({ query = '', sort = HfModelSearch.DEFAULT_SORT, limit = 20, signal, mlx = false, tag = null, days = 0, now = Date.now } = {}) {
    const recentDays = HfModelSearch.windowDays(days);
    const pageSize = recentDays ? HfModelSearch.WINDOW_LIMIT : Math.min(HfModelSearch.MAX_LIMIT, limit);
    const params = HfModelSearch._buildParams({ query, sort, limit: pageSize, mlx, tag });
    const rows = await HfHubClient.get(`${HfHubClient.BASE}/api/models?${params.toString()}`, { signal });
    const results = (Array.isArray(rows) ? rows : []).map(HfModelSearch._toResult).filter((row) => row.repoId);
    return recentDays ? HfModelSearch.publishedWithin(results, recentDays, now()) : results;
  }

  static windowDays(days) {
    const n = Math.floor(Number(days));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  static publishedWithin(rows, days, nowMs) {
    const oldest = nowMs - days * HfModelSearch.DAY_MS;
    return rows.filter((row) => row.createdAt && Date.parse(row.createdAt) >= oldest);
  }

  static sortField(sort) {
    return HfModelSearch.SORTS[sort] || HfModelSearch.SORTS[HfModelSearch.DEFAULT_SORT];
  }

  static _buildParams({ query, sort, limit, mlx, tag }) {
    const gguf = !mlx && !tag;
    const params = new URLSearchParams({
      filter: tag || (mlx ? 'mlx' : 'gguf'),
      sort: HfModelSearch.sortField(sort),
      direction: '-1',
      limit: String(Math.max(1, Math.min(HfModelSearch.WINDOW_LIMIT, limit))),
    });
    const search = HfModelSearch._searchText(query, gguf);
    if (search) params.set('search', search);
    if (gguf) for (const field of HfModelSearch.GGUF_FIELDS) params.append('expand[]', field);
    return params;
  }

  static _searchText(query, gguf) {
    const text = String(query || '').trim();
    if (!text || !gguf || /\bgguf\b/i.test(text)) return text;
    return `${text} gguf`;
  }

  static _toResult(row) {
    const repoId = row.id || row.modelId || '';
    const { author, name } = HfHubClient.splitRepoId(repoId);
    const gguf = row.gguf && typeof row.gguf === 'object' ? row.gguf : null;
    return {
      repoId,
      author,
      name: name || repoId,
      downloads: Number(row.downloads) || 0,
      likes: Number(row.likes) || 0,
      trendingScore: Number(row.trendingScore) || 0,
      updatedAt: row.lastModified || row.createdAt || null,
      createdAt: row.createdAt || null,
      gated: !!row.gated,
      pipelineTag: typeof row.pipeline_tag === 'string' ? row.pipeline_tag : null,
      architecture: gguf && typeof gguf.architecture === 'string' ? gguf.architecture : null,
      paramsB: gguf && Number(gguf.total) > 0 ? Number(gguf.total) / 1e9 : null,
      maxContext: gguf && Number(gguf.context_length) > 0 ? Number(gguf.context_length) : null,
    };
  }
}

module.exports = HfModelSearch;
