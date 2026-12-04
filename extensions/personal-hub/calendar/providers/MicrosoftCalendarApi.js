class MicrosoftCalendarApi {
  static GRAPH = 'graph';
  static OUTLOOK = 'outlook';
  static BASES = { graph: 'https://graph.microsoft.com/v1.0', outlook: 'https://outlook.office.com/api/v2.0' };

  static url(credentials, path) {
    const api = credentials && credentials.api;
    return `${MicrosoftCalendarApi.BASES[api] || MicrosoftCalendarApi.BASES.graph}${path}`;
  }

  static async get(url, credentials, fetchImpl = null) {
    const token = credentials && credentials.accessToken;
    if (!token) throw new Error('Microsoft 365: sign in first');
    const doFetch = fetchImpl || globalThis.fetch;
    const response = await doFetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', Prefer: 'outlook.timezone="UTC"' },
    });
    if (!response.ok) throw MicrosoftCalendarApi._refused(response.status);
    const body = await response.json();
    return credentials.api === MicrosoftCalendarApi.OUTLOOK ? MicrosoftCalendarApi.graphShaped(body) : body;
  }

  static graphShaped(value) {
    if (Array.isArray(value)) return value.map(MicrosoftCalendarApi.graphShaped);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key.charAt(0).toLowerCase() + key.slice(1), MicrosoftCalendarApi.graphShaped(inner)]));
  }

  static _refused(status) {
    const err = new Error(`Microsoft 365: HTTP ${status}`);
    err.status = status;
    return err;
  }
}

module.exports = MicrosoftCalendarApi;
