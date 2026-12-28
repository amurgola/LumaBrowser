const RamPinMessagePort = require('../../shared/runtime/rampin/RamPinMessagePort');
const WakeSpotterSession = require('./WakeSpotterSession');

class WakeSpotterWorker {
  static main() {
    const port = RamPinMessagePort.fromProcess(process);
    if (!port) return process.exit(1);
    const session = new WakeSpotterSession({
      post: (message) => port.post(message),
      exit: (code) => process.exit(code),
    });
    port.on((message) => session.handle(message));
  }
}

WakeSpotterWorker.main();

module.exports = WakeSpotterWorker;
