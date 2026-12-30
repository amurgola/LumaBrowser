import BoundElement from '../app/BoundElement.js';

export default class AddressNote {
  static COPIED = 'Address copied';

  static SHOWN_MS = 1600;

  static NOTE = new BoundElement('urlBarNote');

  static _timer = null;

  static show(text) {
    AddressNote.NOTE.set({ note: text });
    clearTimeout(AddressNote._timer);
    AddressNote._timer = setTimeout(() => AddressNote.NOTE.set({ note: '' }), AddressNote.SHOWN_MS);
  }
}
