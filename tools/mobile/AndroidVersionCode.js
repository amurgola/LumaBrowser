const VersionBumper = require('../build/release/VersionBumper');

class AndroidVersionCode {
  static COMPONENT_LIMIT = 100;

  static of(version) {
    const [major, minor, patch] = VersionBumper.parse(version);
    const limit = AndroidVersionCode.COMPONENT_LIMIT;
    if (minor >= limit || patch >= limit) {
      throw new Error(`Version "${version}" has no Android versionCode: minor and patch must stay below ${limit}`);
    }
    return major * limit * limit + minor * limit + patch;
  }
}

module.exports = AndroidVersionCode;
