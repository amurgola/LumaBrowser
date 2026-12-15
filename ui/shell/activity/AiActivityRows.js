import DefaultProviderOptions from '../settings/providers/DefaultProviderOptions.js';

export default class AiActivityRows {
  static RUNS_KEY = 'runs';

  static groups(state, now = Date.now()) {
    const groups = [];
    if (state.runs.size > 0) groups.push(AiActivityRows._runsGroup(state.runs, now));
    for (const [modelId, model] of state.models) groups.push(AiActivityRows._modelGroup(modelId, model, now));
    return groups;
  }

  static modelName(modelId) {
    const [provider, modelName] = modelId.split('::');
    return `${DefaultProviderOptions.TYPE_LABELS[provider] || provider}: ${modelName || '?'}`;
  }

  static elapsed(ms) {
    const secs = Math.floor(ms / 1000);
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  static _runsGroup(runs, now) {
    const tasks = [...runs].map(([id, run]) => AiActivityRows._task(`run-${id}`, 'processing', run.title, 'Running...', run.startedAt, now));
    return { key: AiActivityRows.RUNS_KEY, name: 'Background runs', concurrency: `Running: ${runs.size}`, tasks };
  }

  static _modelGroup(modelId, model, now) {
    const tasks = [...model.tasks.values()].map((task) => AiActivityRows._queueTask(task, now));
    return {
      key: `model-${modelId}`,
      name: AiActivityRows.modelName(modelId),
      concurrency: `Active: ${model.activeCount} / Max: ${model.maxConcurrency}`,
      tasks,
    };
  }

  static _queueTask(task, now) {
    const processing = task.status === 'processing';
    return AiActivityRows._task(`task-${task.id}`, processing ? 'processing' : 'queued', task.label || task.source,
      processing ? 'Generating...' : 'Waiting...', task.startedAt || task.timestamp, now);
  }

  static _task(key, dot, source, status, timestamp, now) {
    return { key, dot, source: source || '', status, elapsed: timestamp ? AiActivityRows.elapsed(now - timestamp) : '' };
  }
}
