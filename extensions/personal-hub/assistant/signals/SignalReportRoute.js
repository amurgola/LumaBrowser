const SignalIntake = require('./SignalIntake');
const ReportValidator = require('./ReportValidator');
const CredentialReader = require('../../../../core/shared/auth/CredentialReader');
const CredentialSource = require('../../../../core/shared/auth/CredentialSource');

class SignalReportRoute {
  static PATH = '/assistant/report';
  static TOKEN_HEADER = 'x-hub-reporter-token';
  static SOURCES = [CredentialSource.header(SignalReportRoute.TOKEN_HEADER), CredentialSource.bearer()];
  static STATUS_BY_CODE = { [SignalIntake.UNREGISTERED]: 401, [ReportValidator.INVALID]: 400 };
  static FAILED = 'The report could not be filed';

  constructor({ intake }) {
    this._intake = intake;
  }

  mount(router) {
    router.post(SignalReportRoute.PATH, (req, res) => this._report(req, res));
  }

  _report(req, res) {
    try {
      const { report, item, repeated } = this._intake.report({ token: SignalReportRoute.tokenOf(req.headers), report: req.body });
      return res.status(repeated ? 200 : 201).json({ success: true, reportId: report.id, itemId: item ? item.id : null, repeated });
    } catch (error) {
      const status = SignalReportRoute.STATUS_BY_CODE[error && error.code] || 500;
      if (status === 500) console.error('personal-hub assistant: a report could not be filed:', error && error.message);
      return res.status(status).json({ success: false, error: status === 500 ? SignalReportRoute.FAILED : error.message });
    }
  }

  static tokenOf(headers = {}) {
    return CredentialReader.secretFromHeaders(headers, SignalReportRoute.SOURCES) || '';
  }
}

module.exports = SignalReportRoute;
