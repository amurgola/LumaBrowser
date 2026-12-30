import ByteFormatter from '../../../../core/llm-server/ui/js/format/ByteFormatter.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class EngineRows {
  static WEIGHTS_NAME = 'TRELLIS.2 (Microsoft), full precision';
  static WEIGHTS_DETAIL = 'One picture in, a textured GLB out. Fits a 16 GB graphics card.';

  static JOB_LINES = '<div res-display="showProgress"><div class="m3s-progress"><div res-attr="{ style: progressStyle }"></div></div>'
    + '<div class="m3s-progress-label" res-prop="progressLabel"></div></div>'
    + '<div class="luma-form-err" res-prop="error" res-display="error"></div>';

  static RUNTIME = '<div><div class="m3s-row"><div class="m3s-row-main">'
    + '<div class="m3s-row-name"><span res-prop="name"></span> <span class="luma-chip" res-display="recommended">recommended</span>'
    + ' <span class="luma-chip" res-display="installed" res-prop="installedText"></span></div>'
    + '<div class="m3s-row-desc" res-prop="detail"></div></div>'
    + UiParts.button({ label: 'Update', on: 'runtimeInstall', title: 'Download the latest trellis.cpp release again', display: 'installed', attrs: 'disabled: busy' })
    + UiParts.button({ label: 'Remove', on: 'runtimeRemove', tone: 'danger', display: 'installed', attrs: 'disabled: busy' })
    + UiParts.button({ label: 'Install', on: 'runtimeInstall', display: '!installed', style: 'primary ? \'primary\' : \'\'', attrs: 'disabled: busy' })
    + '</div>' + EngineRows.JOB_LINES + '</div>';

  static WEIGHTS = '<div><div class="m3s-row"><div class="m3s-row-main">'
    + '<div class="m3s-row-name"><span res-prop="name"></span> <span class="luma-chip" res-display="installed">downloaded</span></div>'
    + '<div class="m3s-row-desc" res-prop="detail"></div>'
    + '<div class="m3s-row-desc" res-prop="attribution"></div></div>'
    + UiParts.button({ label: 'Delete', on: 'weightsRemove', tone: 'danger', display: 'installed || partly', attrs: 'disabled: busy' })
    + UiParts.button({ label: 'Stop', on: 'weightsCancel', display: 'downloading' })
    + UiParts.button({ labelProp: 'downloadLabel', on: 'weightsDownload', display: '!installed && !downloading', style: 'primary ? \'primary\' : \'\'', attrs: 'disabled: busy' })
    + '</div>' + EngineRows.JOB_LINES + '</div>';

  static NO_RUNTIME = UiParts.empty('There is no prebuilt 3D engine for this kind of computer yet (Windows and Linux on x64 have one).');

  static TEMPLATES = { m3sRuntime: EngineRows.RUNTIME, m3sWeights: EngineRows.WEIGHTS, m3sNoRuntime: EngineRows.NO_RUNTIME };

  static state(status) {
    const jobs = status.jobs || {};
    const engineThere = !!status.activeRuntimeId;
    return {
      runtimes: status.runtimes.map((runtime) => ({ ...EngineRows._runtimeRow(runtime, jobs.runtime, status.generating), primary: !engineThere && !!runtime.recommended })),
      weights: [{ ...EngineRows._weightsRow(status.weights, jobs.weights, status.generating), primary: engineThere }],
      readyText: EngineRows._readyText(status),
    };
  }

  static working(status) {
    const jobs = (status && status.jobs) || {};
    return !!(status && status.generating) || [jobs.runtime, jobs.weights].some((job) => job && !job.done);
  }

  static _readyText(status) {
    if (!status.activeRuntimeId) return 'Install the engine and download the model, then ask the chat for a 3D model of a picture.';
    if (!status.weights.complete) return 'The engine is installed. Download the model to finish.';
    return status.generating ? 'Ready. A model is being made right now.' : 'Ready. Ask the chat for a 3D model of a picture.';
  }

  static _runtimeRow(runtime, job, generating) {
    return {
      key: runtime.id,
      id: runtime.id,
      name: runtime.name,
      recommended: !!runtime.recommended,
      installed: !!runtime.installed,
      installedText: runtime.version ? `installed ${runtime.version}` : 'installed',
      detail: [runtime.description, runtime.sizeNote, runtime.requirementNote].filter(Boolean).join(' · '),
      ...EngineRows._jobLines(job, runtime.id, 'Installing', generating),
    };
  }

  static _weightsRow(weights, job, generating) {
    const lines = EngineRows._jobLines(job, 'trellis2', 'Downloading', generating);
    const partly = !weights.complete && (!!weights.started || weights.presentBytes > 0);
    return {
      key: 'trellis2',
      name: EngineRows.WEIGHTS_NAME,
      installed: !!weights.complete,
      partly,
      downloading: !weights.complete && lines.showProgress,
      downloadLabel: partly ? 'Resume download' : 'Download',
      detail: `${EngineRows.WEIGHTS_DETAIL} · ${ByteFormatter.bytes(weights.totalBytes)} · kept in ${weights.folder}`,
      attribution: weights.attribution || '',
      ...lines,
    };
  }

  static _jobLines(job, id, verb, generating) {
    const own = !!(job && job.id === id);
    const running = own && !job.done;
    const percent = running && job.total ? Math.min(100, Math.round((job.received / job.total) * 100)) : null;
    return {
      busy: !!generating || !!(job && !job.done),
      showProgress: running,
      progressStyle: running ? `width:${percent == null ? 100 : percent}%` : null,
      progressLabel: running ? EngineRows._progressLabel(job, verb, percent) : '',
      error: own && job.done && job.error ? job.error : '',
    };
  }

  static _progressLabel(job, verb, percent) {
    const phase = job.phase === 'extract' ? ', unpacking' : job.phase === 'verify' ? ', checking' : '';
    const file = job.file ? ` ${job.file}` : '';
    return `${verb}${file}${phase}${percent != null ? `: ${percent}% of ${ByteFormatter.bytes(job.total)}` : '...'}`
      + (job.bytesPerSec ? ` · ${ByteFormatter.bytes(job.bytesPerSec)}/s` : '');
  }
}
