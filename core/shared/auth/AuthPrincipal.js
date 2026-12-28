class AuthPrincipal {
  static create({ id, type, verifier, label = '', peerHint = null, kind = null, owner = false, user = false, overrides = null, session = null } = {}) {
    if (!id) return null;
    const name = String(label || '').trim() || String(id);
    return Object.freeze({
      id: String(id),
      type,
      verifier,
      label: name,
      peerHint: peerHint ? String(peerHint) : name,
      kind,
      owner: owner === true,
      user: user === true,
      overrides: overrides || null,
      session: session || null,
    });
  }

  static isOwner(principal) {
    return !!principal && principal.owner === true;
  }

  static userName(principal) {
    return principal && principal.user === true ? principal.label : null;
  }
}

module.exports = AuthPrincipal;
