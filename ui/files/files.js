import FilesAddress from './FilesAddress.js';
import FilesView from './FilesView.js';

new FilesView(document, window.lumaFiles, new FilesAddress(window)).start();
