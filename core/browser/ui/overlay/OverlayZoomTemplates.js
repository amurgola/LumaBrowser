import OverlayMenuTemplates from './OverlayMenuTemplates.js';

export default class OverlayZoomTemplates {
  static PRESS = `${OverlayMenuTemplates.PICK} res-attr="{ 'data-bd-action': action, disabled: disabled === true }"`;

  static step(name, lines) {
    return `<button class="bd-zoom-step" aria-label="${name}" ${OverlayZoomTemplates.PRESS}>`
      + `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">${lines}</svg></button>`;
  }

  static PERCENT = '<span class="bd-zoom-percent" role="status" res-prop="label"></span>';

  static RESET = `<button class="bd-zoom-reset" ${OverlayZoomTemplates.PRESS}>Reset</button>`;

  static ZOOM = '<div class="bd-context-menu bd-zoom" role="group" aria-label="Page zoom" res-prop="rows" res-use="zoomPart" res-use-by="kind"></div>';

  static TEMPLATES = {
    'surface:zoom': OverlayZoomTemplates.ZOOM,
    zoomPart: OverlayZoomTemplates.PERCENT,
    'zoomPart:out': OverlayZoomTemplates.step('Zoom out', '<line x1="5" y1="12" x2="19" y2="12"/>'),
    'zoomPart:in': OverlayZoomTemplates.step('Zoom in', '<line x1="5" y1="12" x2="19" y2="12"/><line x1="12" y1="5" x2="12" y2="19"/>'),
    'zoomPart:reset': OverlayZoomTemplates.RESET,
  };
}
