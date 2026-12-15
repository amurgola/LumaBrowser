import ResonantView from '../resonant/ResonantView.js';

export default class ChatDock {
  static DOCK_KEY = 'luma.code.chatDock';
  static WIDTH_KEY = 'luma.code.chatDockWidth';
  static WIDTH_VAR = '--ce-chat-w';
  static MIN_WIDTH = 320;
  static EDITOR_MIN = 480;
  static GRIP = '<div class="ce-dock-grip" title="Drag to resize. Double-click to reset." res-style="dragging ? \'dragging\' : \'\'" '
    + 'res-onpointerdown="res.gripDown" res-onpointermove="res.gripMove" res-onpointerup="res.gripEnd" '
    + 'res-onpointercancel="res.gripEnd" res-ondblclick="res.gripReset"></div>';

  static wanted() {
    try { return localStorage.getItem(ChatDock.DOCK_KEY) !== '0'; } catch (_) { return true; }
  }

  static setWanted(on) {
    try { localStorage.setItem(ChatDock.DOCK_KEY, on ? '1' : '0'); } catch (_) {}
    window.dispatchEvent(new CustomEvent('luma-code-dock'));
  }

  static buttonState() {
    const on = ChatDock.wanted();
    return { chatActive: on, chatTitle: on ? 'Hide the conversation' : 'Show the conversation beside the editor' };
  }

  static applyWidth(px) {
    if (px) document.body.style.setProperty(ChatDock.WIDTH_VAR, px + 'px');
    else document.body.style.removeProperty(ChatDock.WIDTH_VAR);
  }

  static clamp(width) {
    return Math.max(ChatDock.MIN_WIDTH, Math.min(width, window.innerWidth - ChatDock.EDITOR_MIN));
  }

  static buildGrip(onResized) {
    const holder = document.createElement('div');
    holder.style.display = 'contents';
    document.body.appendChild(holder);
    ChatDock._restoreWidth();
    const grip = { view: null };
    grip.view = new ResonantView({ markup: ChatDock.GRIP, state: { dragging: false }, handlers: ChatDock._dragHandlers(grip, onResized) });
    grip.view.mount(holder).flush();
    return holder.firstElementChild;
  }

  static _restoreWidth() {
    let saved = 0;
    try { saved = parseInt(localStorage.getItem(ChatDock.WIDTH_KEY), 10) || 0; } catch (_) {}
    if (saved) ChatDock.applyWidth(ChatDock.clamp(saved));
  }

  static _dragHandlers(grip, onResized) {
    let width = 0;
    const dragging = (on) => {
      grip.view.state.dragging = on;
      document.body.classList.toggle('ce-dock-dragging', on);
    };
    return {
      gripDown: (item, event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragging(true);
      },
      gripMove: (item, event) => {
        if (!grip.view.state.dragging) return;
        width = ChatDock.clamp(window.innerWidth - event.clientX);
        ChatDock.applyWidth(width);
      },
      gripEnd: () => {
        if (!grip.view.state.dragging) return;
        dragging(false);
        if (width) { try { localStorage.setItem(ChatDock.WIDTH_KEY, String(width)); } catch (_) {} }
        onResized();
      },
      gripReset: () => {
        try { localStorage.removeItem(ChatDock.WIDTH_KEY); } catch (_) {}
        ChatDock.applyWidth(0);
      },
    };
  }
}
