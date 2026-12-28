class CredentialReader {
  static read(req, sources) {
    for (const source of sources) {
      const presented = source.read(req);
      if (presented) return presented;
    }
    return null;
  }

  static secret(req, sources) {
    const presented = CredentialReader.read(req, sources);
    return presented ? presented.secret : null;
  }

  static secretFromHeaders(headers, sources) {
    return CredentialReader.secret({ headers: headers || {} }, sources);
  }
}

module.exports = CredentialReader;
