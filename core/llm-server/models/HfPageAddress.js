class HfPageAddress {
  static HOSTS = ['huggingface.co', 'www.huggingface.co', 'hf.co'];

  static RESERVED = new Set([
    'datasets', 'spaces', 'docs', 'models', 'organizations', 'settings', 'blog', 'papers', 'collections', 'posts',
    'pricing', 'enterprise', 'learn', 'join', 'login', 'logout', 'new', 'new-space', 'new-dataset', 'search',
    'notifications', 'tasks', 'api', 'chat', 'inference-endpoints', 'inference', 'huggingchat', 'brand', 'terms-of-service',
    'privacy', 'changelog', 'welcome', 'oauth', 'storage', 'pro', 'hardware', 'jobs', 'mcp', 'billing', 'subscribe',
    'leaderboards', 'events', 'sitemap', 'organization', 'user', 'deploy', 'kernels', 'trending', 'hub',
  ]);

  static FILE_VIEWS = new Set(['blob', 'resolve']);

  static parse(url) {
    const parsed = HfPageAddress._url(url);
    if (!parsed || !HfPageAddress.HOSTS.includes(parsed.hostname.toLowerCase())) return null;
    const segments = HfPageAddress._segments(parsed.pathname);
    if (!segments || segments.length < 2 || HfPageAddress.RESERVED.has(segments[0].toLowerCase())) return null;
    return { repoId: `${segments[0]}/${segments[1]}`, file: HfPageAddress._fileOf(segments.slice(2)) };
  }

  static fromText(text) {
    const clean = String(text || '').trim();
    if (!/^(?:https?:\/\/)?(?:www\.)?(?:huggingface\.co|hf\.co)\//i.test(clean)) return null;
    return HfPageAddress.parse(/^https?:\/\//i.test(clean) ? clean : `https://${clean}`);
  }

  static _fileOf(rest) {
    if (rest.length < 3 || !HfPageAddress.FILE_VIEWS.has(rest[0])) return null;
    return rest.slice(2).join('/');
  }

  static _segments(pathname) {
    try {
      return pathname.split('/').filter(Boolean).map((segment) => decodeURIComponent(segment));
    } catch (_) {
      return null;
    }
  }

  static _url(url) {
    try {
      const parsed = new URL(String(url || ''));
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed : null;
    } catch (_) {
      return null;
    }
  }
}

module.exports = HfPageAddress;
