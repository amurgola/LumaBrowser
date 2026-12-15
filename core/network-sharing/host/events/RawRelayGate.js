class RawRelayGate {
  static _gates = new Set();

  static register(gate) {
    if (typeof gate !== 'function') throw new Error('RawRelayGate.register needs a gate function');
    const entry = { gate };
    RawRelayGate._gates.add(entry);
    return () => { RawRelayGate._gates.delete(entry); };
  }

  static allows(fields) {
    for (const { gate } of RawRelayGate._gates) {
      let answer = true;
      try { answer = gate(fields); } catch (_) { answer = true; }
      if (answer === false) return false;
    }
    return true;
  }
}

module.exports = RawRelayGate;
