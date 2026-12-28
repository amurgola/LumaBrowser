class CredentialVerifier {
  constructor({ id, type, label, realms, silent = false }) {
    this.id = id;
    this.type = type;
    this.label = label;
    this.realms = realms;
    this.silent = silent;
  }

  verify(_presented, _context) {
    throw new Error(`${this.constructor.name} must implement verify(presented, context)`);
  }
}

module.exports = CredentialVerifier;
