const HostDirectory = require('../hosts/HostDirectory');
const ToolReply = require('./ToolReply');

class MoonlightToolCalls {
  static ACCESS_OFF = 'Remote computers are switched off for AI. The user can allow them under Settings > Moonlight.';
  static SCREENSHOT_CAPTION = 'Screenshot in screen pixels: its coordinates can be passed directly to moonlight_click and moonlight_scroll.';

  constructor({ hosts, tabs, page, settings }) {
    this._hosts = hosts;
    this._tabs = tabs;
    this._page = page;
    this._settings = settings;
  }

  async handle(toolName, args = {}) {
    if (!this._settings.read().agentAccess) return ToolReply.error(MoonlightToolCalls.ACCESS_OFF);
    const tool = this._tools()[toolName];
    if (!tool) return ToolReply.error(`Unknown tool: ${toolName}`);
    try {
      return await tool(args || {});
    } catch (error) {
      return ToolReply.error(error.message);
    }
  }

  _tools() {
    const onScreen = (action) => async (args) => {
      const stream = await this._openStream(args.host);
      return ToolReply.done(await action(stream.tabId, args, stream.host));
    };
    return {
      moonlight_list_hosts: async () => ToolReply.done(await this._listHosts()),
      moonlight_open: async (args) => ToolReply.done(await this._open(args)),
      moonlight_screenshot: async (args) => this._screenshot(args),
      moonlight_click: onScreen(async (tabId, args) => { await this._page.click(tabId, args); return { clicked: [args.x, args.y] }; }),
      moonlight_scroll: onScreen(async (tabId, args) => { await this._page.scroll(tabId, args); return { scrolled: args.direction || 'down' }; }),
      moonlight_type: onScreen(async (tabId, args) => { await this._page.type(tabId, String(args.text || ''), { submit: !!args.submit }); return { typed: true }; }),
      moonlight_press_key: onScreen(async (tabId, args) => { await this._page.pressKeys(tabId, args.keys); return { pressed: args.keys }; }),
      moonlight_close: async (args) => ToolReply.done(await this._close(args)),
      moonlight_wake: async (args) => ToolReply.done(await this._wake(args)),
    };
  }

  async _listHosts() {
    const [{ hosts }, streams] = await Promise.all([this._hosts.overview({ settle: true }), this._tabs.streams()]);
    const openIds = new Set(streams.map((stream) => stream.hostId));
    return {
      hosts: hosts.map((host) => ({
        id: host.id, name: host.name, paired: host.paired, state: host.state, apps: host.apps.map((app) => app.title), open: openIds.has(host.id),
      })),
    };
  }

  async _open(args) {
    const host = await this._hosts.find(args.host, { fresh: true });
    MoonlightToolCalls._assertReachable(host);
    const app = HostDirectory.appOf(host, args.app);
    const { tabId } = await this._tabs.open(host, app, { show: !!args.show });
    const size = await this._page.waitUntilStreaming(tabId);
    return { host: host.name, app: app.title, tabId, ...size };
  }

  async _screenshot(args) {
    const { tabId } = await this._openStream(args.host);
    const frame = await this._page.frame(tabId);
    return ToolReply.image(frame.png, `${MoonlightToolCalls.SCREENSHOT_CAPTION} The screen is ${frame.width} by ${frame.height}.`);
  }

  async _close(args) {
    const { host } = await this._openStream(args.host);
    await this._tabs.close(host.id);
    if (args.quit) await this._hosts.quitApp(host.id);
    return { closed: host.name, quit: !!args.quit };
  }

  async _wake(args) {
    const host = await this._hosts.find(args.host);
    await this._hosts.wake(host.id);
    return { woke: host.name };
  }

  async _openStream(reference) {
    const streams = await this._tabs.streams();
    if (reference == null || String(reference).trim() === '') return this._onlyStream(streams);
    const host = await this._hosts.find(reference);
    const stream = streams.find((candidate) => candidate.hostId === host.id);
    if (!stream) throw new Error(`${host.name} is not open. Open it with moonlight_open.`);
    return { tabId: stream.tabId, host };
  }

  async _onlyStream(streams) {
    if (!streams.length) throw new Error('No remote computer is open. Open one with moonlight_open.');
    if (streams.length > 1) throw new Error('Several remote computers are open: pass host.');
    return { tabId: streams[0].tabId, host: await this._hosts.find(streams[0].hostId) };
  }

  static _assertReachable(host) {
    if (!host.paired) throw new Error(`${host.name} is not paired. The user pairs it under Settings > Moonlight.`);
    if (host.state === HostDirectory.OFFLINE) throw new Error(`${host.name} is offline. moonlight_wake can switch it on if it supports that.`);
  }
}

module.exports = MoonlightToolCalls;
