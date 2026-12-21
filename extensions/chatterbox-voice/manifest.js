module.exports = {
  id: 'chatterbox-voice',
  name: 'Chatterbox Voice Cloning',
  version: '1.0.2',
  description:
    'Clone a voice from a short recording and have voice conversations and '
    + 'read-aloud speak with it. Adds Resemble AI’s open Chatterbox models '
    + '(MIT) and KittenML’s KittenTTS 2 (Stellon Labs Community License: free '
    + 'under 1M USD revenue and funding, commercial use needs registration and '
    + 'a "Powered by KittenML" notice) running on the audio.cpp engine '
    + '(Apache-2.0, GPU or CPU) as an extra engine in the chat’s voice picker, '
    + 'plus a "Voice cloning" tab in the LLM Setup area to manage voices.',

  distributable: true,

  dependencies: {},

  main: './main.js',

  setupTab: {
    id: 'chatterbox-voice',
    label: 'Voice cloning',
    group: 'engines',
    file: './setup-ui.js',
    assets: ['./setup-ui.css', './ui/ClipAudio.js', './ui/ClipRecorder.js', './ui/ClipTransport.js', './ui/EnginePanel.js',
      './ui/VoiceCard.js', './ui/VoiceCloningTab.js', './ui/VoiceForm.js'],
  },
};
