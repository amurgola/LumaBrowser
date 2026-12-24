const dns = require('dns');
const net = require('net');
const IpClass = require('./IpClass');

class PeerRoute {
  static PLACES = Object.freeze({ COMPUTER: 'computer', NETWORK: 'network', INTERNET: 'internet' });

  static NETWORK_CLASSES = Object.freeze(['private', 'link-local', 'cgnat']);

  static LOOKUP_TIMEOUT_MS = 1500;

  static of(endpoint, address = null) {
    const url = PeerRoute._url(endpoint);
    if (!url) return null;
    return { place: PeerRoute._place(PeerRoute._host(url), address), encrypted: url.protocol === 'https:' };
  }

  static async resolve(endpoint, lookup = dns.promises.lookup) {
    const url = PeerRoute._url(endpoint);
    if (!url) return null;
    const host = PeerRoute._host(url);
    if (net.isIP(host)) return host;
    try {
      const answer = await PeerRoute._inTime(lookup(host));
      return (answer && answer.address) || null;
    } catch (_) {
      return null;
    }
  }

  static _place(host, address) {
    const ip = net.isIP(host) ? host : (address && net.isIP(address) ? address : null);
    if (ip) return PeerRoute._placeOfIp(ip);
    if (host === 'localhost') return PeerRoute.PLACES.COMPUTER;
    return !host.includes('.') || host.endsWith('.local') ? PeerRoute.PLACES.NETWORK : PeerRoute.PLACES.INTERNET;
  }

  static _placeOfIp(ip) {
    const kind = IpClass.classifyIp(ip);
    if (kind === 'loopback') return PeerRoute.PLACES.COMPUTER;
    return PeerRoute.NETWORK_CLASSES.includes(kind) ? PeerRoute.PLACES.NETWORK : PeerRoute.PLACES.INTERNET;
  }

  static _url(endpoint) {
    try {
      const url = new URL(String(endpoint || ''));
      return /^https?:$/.test(url.protocol) ? url : null;
    } catch (_) {
      return null;
    }
  }

  static _host(url) {
    return url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  }

  static _inTime(promise) {
    let timer;
    const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('lookup timed out')), PeerRoute.LOOKUP_TIMEOUT_MS); });
    return Promise.race([promise, late]).finally(() => clearTimeout(timer));
  }
}

module.exports = PeerRoute;
