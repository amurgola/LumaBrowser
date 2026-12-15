import LabSettings from './LabSettings.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class LabDimensionsView {
  static MARKUP = '<span class="rpl-res-title">Dimensions</span>'
    + '<div class="rpl-res-list" res="types" res-use="labResolution" res-container></div>';

  static INPUT = '<input type="number" min="64" max="2048" step="8"';

  static TYPE = '<div class="rpl-res-grp"><span class="lab" res-prop="label"></span><span class="rpl-res-wh">'
    + LabDimensionsView.INPUT + ' res-prop="width" res-onchange="res.setWidth" '
    + 'res-style="widthChanged ? \'changed\' : \'\'" res-attr="{ title: widthTitle }">'
    + '<span class="x">×</span>'
    + LabDimensionsView.INPUT + ' res-prop="height" res-onchange="res.setHeight" '
    + 'res-style="heightChanged ? \'changed\' : \'\'" res-attr="{ title: heightTitle }">'
    + '</span><span class="hint" res-prop="hint"></span></div>';

  constructor(settings) {
    this._settings = settings;
    this._view = new ResonantView({
      markup: LabDimensionsView.MARKUP,
      templates: { labResolution: LabDimensionsView.TYPE },
      state: { types: LabDimensionsView._rows(settings) },
      handlers: {
        setWidth: (type) => this._set(type, 'width'),
        setHeight: (type) => this._set(type, 'height'),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  refresh() {
    this._view.set({ types: LabDimensionsView._rows(this._settings) });
    return this;
  }

  settled() {
    return this._view.settled();
  }

  _set(type, dimension) {
    const value = this._settings.setDimension(type.key, dimension, type[dimension]);
    type[dimension] = value;
    type[dimension + 'Changed'] = value !== this._settings.defaultDimensions(type.key)[dimension];
  }

  static _rows(settings) {
    return LabSettings.RES_TYPES.map((type) => {
      const defaults = settings.defaultDimensions(type.key);
      const width = settings.dimension(type.key, 'width');
      const height = settings.dimension(type.key, 'height');
      return {
        key: type.key,
        label: type.label,
        hint: type.hint,
        width,
        height,
        widthChanged: Number(width) !== defaults.width,
        heightChanged: Number(height) !== defaults.height,
        widthTitle: type.label + ' width',
        heightTitle: type.label + ' height',
      };
    });
  }
}
