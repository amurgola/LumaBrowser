export default class EnginePanel {
  static CPU_NOTE = 'CPU build in use: a sentence takes several times longer than it lasts to synthesize. '
    + 'A GPU build (CUDA, Vulkan or Metal) answers in well under a second.';

  static JOB_LINES = '<div res-display="showProgress"><div class="cv-progress"><div res-attr="{ style: progressStyle }"></div></div>'
    + '<div class="cv-progress-label" res-prop="progressLabel"></div></div>'
    + '<div class="luma-form-err" res-prop="error" res-display="error"></div>';

  static RUNTIME = '<div class="cv-engine-item"><div class="cv-row"><div class="cv-row-main">'
    + '<div class="cv-row-name"><span res-prop="name"></span> <span class="luma-chip" res-display="recommended">recommended</span>'
    + ' <span class="luma-chip" res-display="installed">installed</span>'
    + ' <span class="luma-chip cv-chip-active" res-display="inUse">in use</span></div>'
    + '<div class="cv-row-desc" res-prop="detail"></div></div>'
    + '<button type="button" class="luma-btn" res-display="installed && !inUse" res-onclick="res.runtimeUse">Use</button>'
    + '<button type="button" class="luma-btn" title="Download the latest audio.cpp release again" res-display="installed"'
    + ' res-attr="{ disabled: busy }" res-onclick="res.runtimeInstall">Reinstall</button>'
    + '<button type="button" class="luma-btn danger" res-display="installed" res-attr="{ disabled: busy }" res-onclick="res.runtimeRemove">Remove</button>'
    + '<button type="button" class="luma-btn" res-display="!installed" res-style="recommended ? \'primary\' : \'\'"'
    + ' res-attr="{ disabled: busy }" res-onclick="res.runtimeInstall">Install</button>'
    + '</div>' + EnginePanel.JOB_LINES + '</div>';

  static MODEL = '<div class="cv-engine-item"><div class="cv-row"><div class="cv-row-main">'
    + '<div class="cv-row-name"><span res-prop="name"></span> <span class="luma-chip" res-display="installed">installed</span></div>'
    + '<div class="cv-row-desc" res-prop="detail"></div>'
    + '<div class="cv-row-desc cv-license-note" res-prop="licenseNote" res-display="licenseNote"></div>'
    + '<div class="luma-form-err" res-prop="runtimeNote" res-display="runtimeNote"></div></div>'
    + '<button type="button" class="luma-btn danger" res-display="installed" res-attr="{ disabled: busy }" res-onclick="res.modelDelete">Delete</button>'
    + '<button type="button" class="luma-btn" res-display="downloading" res-onclick="res.modelCancel">Cancel</button>'
    + '<button type="button" class="luma-btn" res-display="!installed && !downloading" res-style="primary ? \'primary\' : \'\'"'
    + ' res-attr="{ disabled: busy }" res-onclick="res.modelDownload">Download</button>'
    + '</div>' + EnginePanel.JOB_LINES + '</div>';

  static NO_RUNTIME = '<div class="luma-empty">No prebuilt audio.cpp package for this platform yet.</div>';

  static MARKUP = '<div class="cv-engine-host"><div class="cv-engine">'
    + '<div class="cv-engine-title">Engine and models <span class="luma-badge" res="engineBadge"></span></div>'
    + '<div class="cv-engine-grid">'
    + '<div class="cv-engine-col"><div class="cv-sub">audio.cpp engine</div>'
    + '<div class="cv-engine-rows" res="runtimes" res-use="cvRuntime" res-empty="cvNoRuntime" res-container></div></div>'
    + '<div class="cv-engine-col"><div class="cv-sub">Voice models</div>'
    + '<div class="cv-engine-rows" res="models" res-use="cvModel" res-container></div>'
    + '<div class="cv-row" res-display="cloneModels.length > 1"><div class="cv-row-main"><div class="cv-row-name">Clone with</div>'
    + '<div class="cv-row-desc">The model your cloned voices speak through. KittenTTS 2 needs each clip’s transcript.</div></div>'
    + '<select class="cv-select" data-clone-model res="cloneModelId" res-options="cloneModels" res-onchange="res.cloneModel"></select></div>'
    + '</div></div>'
    + '<div class="cv-row-desc cv-cpu-note" res-display="cpuBuild">' + EnginePanel.CPU_NOTE + '</div>'
    + '</div></div>';

  static TEMPLATES = { cvRuntime: EnginePanel.RUNTIME, cvModel: EnginePanel.MODEL, cvNoRuntime: EnginePanel.NO_RUNTIME };

  static state(status) {
    const active = status.activeRuntime;
    const jobs = status.jobs || {};
    return {
      engineBadge: EnginePanel._badge(active, status.server || {}),
      runtimes: status.runtimes.filter((runtime) => runtime.available).map((runtime) => EnginePanel._runtimeRow(runtime, active, jobs.runtime)),
      models: status.models.map((model) => EnginePanel._modelRow(model, jobs.model)),
      cloneModels: (status.cloneModels || []).map((model) => ({ value: model.id, label: model.name })),
      cloneModelId: status.cloneModelId || '',
      cpuBuild: !!(active && active.backend === 'cpu'),
    };
  }

  static size(bytes) {
    return bytes >= 1024 * 1024 * 1024 ? (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB' : Math.round(bytes / (1024 * 1024)) + ' MB';
  }

  static _badge(active, server) {
    if (!active) return 'engine not installed';
    return active.id.replace('audiocpp-', 'audio.cpp ') + (server.state === 'ready' ? ' · running' : '');
  }

  static _runtimeRow(runtime, active, job) {
    return {
      key: runtime.id,
      id: runtime.id,
      name: runtime.name,
      recommended: !!runtime.recommended,
      installed: !!runtime.installed,
      inUse: !!(active && active.id === runtime.id),
      detail: runtime.description + (runtime.sizeNote ? ' · ' + runtime.sizeNote : '') + (runtime.requirementNote ? ' · ' + runtime.requirementNote : ''),
      ...EnginePanel._jobLines(job, runtime.id, 'Installing'),
    };
  }

  static _modelRow(model, job) {
    const lines = EnginePanel._jobLines(job, model.id, 'Downloading');
    return {
      key: model.id,
      id: model.id,
      name: model.name,
      sizeBytes: model.sizeBytes,
      installed: !!model.installed,
      primary: model.id === 'chatterbox',
      downloading: !model.installed && lines.showProgress,
      detail: model.description + ' · ' + EnginePanel.size(model.sizeBytes) + ' · ' + model.license,
      licenseNote: model.licenseNote || '',
      runtimeNote: model.runtimeSupported === false ? (model.runtimeNote || 'Needs a newer audio.cpp engine.') : '',
      ...lines,
    };
  }

  static _jobLines(job, id, verb) {
    const own = !!(job && job.id === id);
    const running = own && !job.done;
    const percent = running && job.total ? Math.min(100, Math.round((job.received / job.total) * 100)) : null;
    return {
      busy: !!(job && !job.done),
      showProgress: running,
      progressStyle: running ? 'width:' + (percent == null ? 100 : percent) + '%' : null,
      progressLabel: running ? EnginePanel._progressLabel(job, verb, percent) : '',
      error: own && job.done && job.error ? job.error : '',
    };
  }

  static _progressLabel(job, verb, percent) {
    const phase = job.phase === 'extract' ? ', unpacking' : job.phase === 'verify' ? ', verifying' : '';
    return verb + phase + (percent != null ? ': ' + percent + '% of ' + EnginePanel.size(job.total) : '…')
      + (job.bytesPerSec ? ' · ' + EnginePanel.size(job.bytesPerSec) + '/s' : '');
  }
}
