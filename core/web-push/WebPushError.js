class WebPushError extends Error {
  static NOT_ALLOWED = 'NotAllowedError';
  static INVALID_STATE = 'InvalidStateError';
  static NOT_SUPPORTED = 'NotSupportedError';
  static ABORTED = 'AbortError';

  constructor(name, message) {
    super(message);
    this.name = name;
  }
}

module.exports = WebPushError;
