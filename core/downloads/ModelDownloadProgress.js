class ModelDownloadProgress {
  static changes(type, payload = {}) {
    const read = ModelDownloadProgress.READERS[type];
    return read ? read(payload) : {};
  }

  static READERS = {
    start: (p) => ModelDownloadProgress._withPath(p, { step: '', activity: '' }),
    'file-start': (p) => ModelDownloadProgress._withPath({}, {
      step: Number(p.total) > 1 ? `File ${Number(p.index) + 1} of ${p.total}` : '', activity: '', received: 0, total: 0,
    }),
    part: (p) => ({ step: `Part ${p.index} of ${p.count}`, activity: '' }),
    'companion-start': (p) => ({ step: ModelDownloadProgress._capitalized(p.label || 'Companion file'), activity: '', received: 0, total: Number(p.approxBytes) || 0 }),
    resume: () => ({ activity: 'Resuming' }),
    download: (p) => ({ ...ModelDownloadProgress._bytes(p.received, p.total), etaMs: Number.isFinite(p.etaMs) ? p.etaMs : null, activity: '', percent: null }),
    verify: (p) => ({ ...ModelDownloadProgress._bytes(p.read, p.total), etaMs: null, activity: 'Verifying' }),
    extract: () => ({ activity: 'Extracting', etaMs: null }),
    progress: (p) => ModelDownloadProgress._progress(p),
  };

  static phase(record) {
    return [record.step, record.activity].filter(Boolean).join(' · ');
  }

  static _progress(p) {
    if (Number.isFinite(p.percent)) return { percent: Math.max(0, Math.min(100, p.percent)) };
    if (Number(p.total) > 0 && Number.isFinite(Number(p.received))) return ModelDownloadProgress._bytes(p.received, p.total);
    const steps = Number(p.totalSteps);
    return steps > 0 && Number.isFinite(Number(p.step)) ? { percent: Math.max(0, Math.min(100, (Number(p.step) / steps) * 100)) } : {};
  }

  static _bytes(received, total) {
    return { received: Math.max(0, Number(received) || 0), total: Math.max(0, Number(total) || 0) };
  }

  static _withPath(p, changes) {
    const savePath = p.destPath || p.destDir || p.dir || '';
    return savePath ? { ...changes, savePath: String(savePath) } : changes;
  }

  static _capitalized(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}

module.exports = ModelDownloadProgress;
