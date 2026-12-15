import OverlayInput from './OverlayInput.js';
import OverlayView from './OverlayView.js';

const input = new OverlayInput(window.overlayAPI, window, document).attach();
new OverlayView(document.getElementById('root'), window.overlayAPI, window, input).attach();
