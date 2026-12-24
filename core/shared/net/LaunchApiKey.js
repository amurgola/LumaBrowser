class LaunchApiKey {
  static from(apiSecurity) {
    if (!apiSecurity) return { required: false, key: null, keyCount: 0 };
    const config = apiSecurity.getConfig();
    const keys = Array.isArray(config.apiKeys) ? config.apiKeys : [];
    return { required: !!config.requireApiKey, key: keys.length > 0 ? keys[0].key : null, keyCount: keys.length };
  }
}

module.exports = LaunchApiKey;
