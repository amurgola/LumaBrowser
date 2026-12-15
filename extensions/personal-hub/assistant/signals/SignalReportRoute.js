const SignalIntake = require('./SignalIntake');
const ReportValidator = require('./ReportValidator');

class SignalReportRoute {
  static PATH = '/assistant/report';
  static TOKEN_HEADER = 'x-hub-reporter-token';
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
    const explicit = headers[SignalReportRoute.TOKEN_HEADER];
    if (typeof explicit === 'string' && explicit.trim()) return explicit.trim();
    const match = typeof headers.authorization === 'string' ? /^Bearer\s+(.+)$/i.exec(headers.authorization.trim()) : null;
    return match ? match[1].trim() : '';
  }
}

module.exports = SignalReportRoute;
