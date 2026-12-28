const CredentialReader = require('../../shared/auth/CredentialReader');
const CredentialSource = require('../../shared/auth/CredentialSource');

class SharingCredentialReader {
  static COOKIE_NAME = 'luma_share_token';
  static QUERY_NAME = 'token';
  static HEADER_SOURCES = [CredentialSource.bearer(), CredentialSource.basic()];
  static BROWSER_SOURCES = [
    ...SharingCredentialReader.HEADER_SOURCES,
    CredentialSource.query(SharingCredentialReader.QUERY_NAME),
    CredentialSource.cookie(SharingCredentialReader.COOKIE_NAME),
  ];

  static header(req) {
    return CredentialReader.read(req, SharingCredentialReader.HEADER_SOURCES);
  }

  static browser(req) {
    return CredentialReader.read(req, SharingCredentialReader.BROWSER_SOURCES);
  }
}

module.exports = SharingCredentialReader;
