import ChatIcons from '../chat/ChatIcons.js';
import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';

export default class RuntimeInstallModal {
  static AUTO_INFO = 'Fetch the official prebuilt binary from the project’s GitHub releases and install it into the managed runtimes folder. Recommended: no manual setup, kept in one place, and easy to update or remove later.';
  static NO_PREBUILT_INFO = 'No prebuilt binary is published for this platform, so it can’t be auto-downloaded. Build it from source, then use Locate to point at your executable.';

  static MARKUP = `
            <div class="luma-modal rt-modal" role="dialog" aria-labelledby="rtModalTitle">
                <div class="rt-modal-header">
                    <h3 class="luma-modal-title" id="rtModalTitle"><span res="verb"></span> <span res="name"></span></h3>
                    ${UiParts.iconButton({ iconHtml: ChatIcons.x, name: 'Close', on: 'cancel', cls: 'rt-modal-x' })}
                </div>
                <div class="rt-modal-body">
                    <p class="rt-modal-lead">How would you like to <span res="lead"></span> <span res="name"></span>?</p>
                    <p class="rt-modal-warning" res-display="hardwareNote"><b>This computer does not look ready for it.</b> <span res="hardwareNote"></span> You can still install it, but expect it to run on the CPU or fail to start until that is fixed.</p>
                    <div class="rt-opt" res-style="assetSupported ? '' : 'is-disabled'">
                        <div class="rt-opt-title">Automatically download</div>
                        <p class="rt-opt-info" res="autoInfo"></p>
                        <div class="rt-opt-action"><span res="autoActions" res-use="action"></span></div>
                    </div>
                    <div class="rt-opt">
                        <div class="rt-opt-title">Locate an existing install</div>
                        <p class="rt-opt-info">Already have <span res="name"></span> built or installed somewhere? Pick the folder that contains its executable and it’ll be used in place: nothing is downloaded or copied.</p>
                        <div class="rt-opt-action">${UiParts.button({ label: 'Locate folder…', on: 'locate', tone: 'primary', small: true })}</div>
                    </div>
                </div>
                <div class="rt-modal-footer">
                    ${UiParts.button({ label: 'Cancel', on: 'cancel', small: true })}
                </div>
            </div>
        `;

  static open(opts) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'luma-modal-overlay rt-modal-wrap';
      document.body.appendChild(wrap);
      const finish = RuntimeInstallModal._finisher(wrap, resolve);
      wrap.setAttribute('res-onclick', 'res.surround');
      new ResonantView({
        markup: RuntimeInstallModal.MARKUP,
        state: RuntimeInstallModal.state(opts || {}),
        handlers: {
          action: (entry) => { if (entry.id === 'auto') finish('auto'); },
          locate: () => finish('locate'),
          cancel: () => finish(null),
          surround: (_, event) => { if (event.target === wrap) finish(null); },
        },
      }).mount(wrap);
    });
  }

  static state(o) {
    const installed = !!o.installed;
    const assetSupported = o.assetSupported !== false;
    return {
      name: o.name || 'this runtime',
      verb: installed ? 'Update' : 'Install',
      lead: installed ? 'update' : 'set up',
      assetSupported,
      autoInfo: assetSupported ? RuntimeInstallModal.AUTO_INFO : RuntimeInstallModal.NO_PREBUILT_INFO,
      autoActions: [assetSupported
        ? { key: 'auto', id: 'auto', label: installed ? 'Download latest' : 'Auto-download', tone: 'primary', title: '', disabled: false }
        : { key: 'unavailable', id: 'unavailable', label: 'Unavailable', tone: '', title: 'No prebuilt for this platform', disabled: true }],
      hardwareNote: o.hardware && o.hardware.ready === false ? (o.hardware.note || 'This host does not meet its hardware requirement.') : '',
    };
  }

  static _finisher(wrap, resolve) {
    let done = false;
    const onKey = (event) => { if (event.key === 'Escape') finish(null); };
    const finish = (value) => {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', onKey);
      wrap.remove();
      resolve(value);
    };
    document.addEventListener('keydown', onKey);
    return finish;
  }
}
