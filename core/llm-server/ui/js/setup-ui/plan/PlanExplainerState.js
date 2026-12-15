import GpuProcessPanel from './GpuProcessPanel.js';

export default class PlanExplainerState {
  static PILLS = {
    ready: ['ok', 'running'],
    starting: ['warn', 'starting'],
    stopping: ['warn', 'stopping'],
    error: ['bad', 'failed'],
    idle: ['accent', 'stopped'],
  };

  static from(status, startError) {
    const state = status.state;
    const [pillClass, pillText] = PlanExplainerState.pill(state);
    const failure = PlanExplainerState.failure(status, startError);
    const busy = state === 'starting' || state === 'stopping';
    const running = state === 'ready' || state === 'starting';
    return {
      shown: true,
      pillClass,
      pillText,
      headline: PlanExplainerState.headline(status.plan),
      decision: PlanExplainerState.decision(status.plan.notes) || '',
      errorTitle: failure ? failure.title : '',
      errorAdvice: failure ? failure.advice : '',
      shortfall: failure && failure.shortfall ? failure.shortfall : '',
      outOfMemory: !!(failure && failure.outOfMemory),
      notes: status.plan.notes.map((note, index) => ({ key: 'n' + index, text: String(note) })),
      running,
      startShown: !running,
      startBusyState: busy,
      startText: state === 'error' ? 'Start again' : 'Start server',
      stopped: state === 'idle',
    };
  }

  static pill(state) {
    return PlanExplainerState.PILLS[state] || ['accent', state];
  }

  static headline(plan) {
    return [plan.modelName, plan.runtimeName].filter(Boolean).join(' · ')
      + (plan.port ? ` · port ${Number(plan.port)}` : '');
  }

  static decision(notes) {
    const found = notes.find((note) => String(note).startsWith('Decision:'));
    return found ? String(found).replace(/^Decision:\s*/, '') : null;
  }

  static failure(status, startError) {
    if (status.state === 'error') {
      const info = status.lastErrorInfo;
      const fallback = String(status.lastError || '').split('\n')[0];
      const outOfMemory = !!info && info.kind === 'oom';
      return {
        title: info ? info.title : 'The server failed',
        advice: info ? info.advice : (fallback || 'See the server log below.'),
        outOfMemory,
        shortfall: outOfMemory ? GpuProcessPanel.shortfallText(info.shortfall) : null,
      };
    }
    if (startError) return { title: 'Could not start', advice: startError, outOfMemory: false, shortfall: null };
    return null;
  }
}
