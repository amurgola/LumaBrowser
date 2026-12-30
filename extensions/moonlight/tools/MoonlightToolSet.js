const HOST = { type: 'string', description: 'Host name (or id) from moonlight_list_hosts. Optional while exactly one host is open.' };
const X = { type: 'number', description: 'Horizontal pixel of the screenshot (from the left edge)' };
const Y = { type: 'number', description: 'Vertical pixel of the screenshot (from the top edge)' };

class MoonlightToolSet {
  static TOOLS = Object.freeze([
    {
      name: 'moonlight_list_hosts',
      description: 'List the remote computers of the user (Sunshine or Apollo hosts): whether each is paired, whether it is on (free or busy) or offline, the apps it offers, and whether it is open in a tab.',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'moonlight_open',
      description: 'Connect to a remote computer and wait for its picture. It opens in a browser tab; the other moonlight_* tools then act on it. The host must be paired and on.',
      inputSchema: {
        type: 'object',
        properties: {
          host: { type: 'string', description: 'Host name from moonlight_list_hosts. Optional while exactly one host is paired.' },
          app: { type: 'string', description: 'App title from moonlight_list_hosts. Default: Desktop, the whole screen.' },
          show: { type: 'boolean', description: 'Bring the tab to the front so the user can watch (default false)' },
        },
      },
      mutating: true,
    },
    {
      name: 'moonlight_screenshot',
      description: 'Capture the screen of an open remote computer as a PNG. Look again after acting: a click or a key shows nothing in its reply.',
      inputSchema: { type: 'object', properties: { host: HOST } },
    },
    {
      name: 'moonlight_click',
      description: 'Click on the screen of a remote computer at a pixel read off moonlight_screenshot.',
      inputSchema: {
        type: 'object',
        properties: {
          host: HOST,
          x: X,
          y: Y,
          button: { type: 'string', enum: ['left', 'middle', 'right'], description: 'Mouse button (default: left)' },
          double: { type: 'boolean', description: 'Double click (default false)' },
        },
        required: ['x', 'y'],
      },
      mutating: true,
    },
    {
      name: 'moonlight_type',
      description: 'Type text on a remote computer, into whatever has the keyboard there. Click the field first.',
      inputSchema: {
        type: 'object',
        properties: {
          host: HOST,
          text: { type: 'string', description: 'The text to type' },
          submit: { type: 'boolean', description: 'Press Enter after the text (default false)' },
        },
        required: ['text'],
      },
      mutating: true,
    },
    {
      name: 'moonlight_press_key',
      description: 'Press a key or a key combination on a remote computer, such as "enter", "esc", "f5", "ctrl+c", "alt+tab" or "win+r".',
      inputSchema: {
        type: 'object',
        properties: { host: HOST, keys: { type: 'string', description: 'Keys joined by +, modifiers first (ctrl, shift, alt, win)' } },
        required: ['keys'],
      },
      mutating: true,
    },
    {
      name: 'moonlight_scroll',
      description: 'Turn the mouse wheel over a point of the screen of a remote computer.',
      inputSchema: {
        type: 'object',
        properties: {
          host: HOST,
          x: X,
          y: Y,
          direction: { type: 'string', enum: ['up', 'down', 'left', 'right'], description: 'Default: down' },
          amount: { type: 'number', description: 'Wheel notches (default 3)' },
        },
        required: ['x', 'y'],
      },
      mutating: true,
    },
    {
      name: 'moonlight_close',
      description: 'Disconnect from a remote computer by closing its tab. What runs there keeps running unless quit is true.',
      inputSchema: {
        type: 'object',
        properties: { host: HOST, quit: { type: 'boolean', description: 'Also end the app the host started for the stream (default false)' } },
      },
      mutating: true,
    },
    {
      name: 'moonlight_wake',
      description: 'Send a wake-up signal (Wake-on-LAN) to a remote computer that is offline. It needs up to a minute to come on.',
      inputSchema: { type: 'object', properties: { host: { type: 'string', description: 'Host name from moonlight_list_hosts' } }, required: ['host'] },
      mutating: true,
    },
  ]);
}

module.exports = MoonlightToolSet;
