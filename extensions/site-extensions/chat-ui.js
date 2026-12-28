import BuilderChatHooks from './ui/BuilderChatHooks.js';

const registry = window.LumaChatExt;

if (registry && typeof registry.registerMode === 'function') registry.registerMode(new BuilderChatHooks(window).hooks());
