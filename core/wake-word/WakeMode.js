const ChatModeRegistry = require('../llm-server/chat/ChatModeRegistry');
const WakeConversations = require('./WakeConversations');
const WakePrompt = require('./WakePrompt');

class WakeMode {
  static MODE_ID = WakeConversations.MODE_ID;
  static TEMPERATURE = 0.3;

  constructor({ screen, screenTool = null, canSee = () => false, canCapture = () => false, registry = ChatModeRegistry.shared } = {}) {
    this._screen = screen;
    this._screenTool = screenTool;
    this._canSee = canSee;
    this._canCapture = canCapture;
    this._registry = registry;
  }

  register() {
    this._registry.register(this.descriptor());
    return this;
  }

  descriptor() {
    return {
      id: WakeMode.MODE_ID,
      label: 'Hey Luma',
      description: 'The voice assistant that answers after you say "Hey Luma".',
      requirements: ['llm'],
      hidden: true,
      agent: true,
      choices: false,
      buildTurn: (args) => this.buildTurn(args),
    };
  }

  async buildTurn({ modelRef = null } = {}) {
    const canLook = this._canLook(modelRef);
    return {
      systemPrompt: WakePrompt.system({ canLook }),
      turnPrompt: WakePrompt.screen(await this._readScreen()),
      temperature: WakeMode.TEMPERATURE,
      agent: true,
      tools: canLook ? [this._screenTool.definition()] : [],
      modelRef,
    };
  }

  _canLook(modelRef) {
    try {
      return !!this._screenTool && !!this._canCapture() && !!this._canSee(modelRef);
    } catch (_) {
      return false;
    }
  }

  async _readScreen() {
    try {
      return this._screen ? await this._screen.read() : null;
    } catch (_) {
      return null;
    }
  }
}

module.exports = WakeMode;
