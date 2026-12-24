export default class PeerRouteText {
  static PLACES = Object.freeze({
    computer: { chip: 'This computer', where: 'on this computer' },
    network: { chip: 'Your network', where: 'on your network' },
    internet: { chip: 'Internet', where: 'over the internet' },
  });

  static chip(route) {
    const place = PeerRouteText._place(route);
    if (!place) return '';
    return route.place === 'computer' ? place.chip : `${place.chip} · ${route.encrypted ? 'encrypted' : 'not encrypted'}`;
  }

  static tone(route) {
    if (!PeerRouteText._place(route) || route.place === 'computer' || route.encrypted) return '';
    return route.place === 'internet' ? 'bad' : 'warn';
  }

  static tip(route, name) {
    const place = PeerRouteText._place(route);
    if (!place) return '';
    const who = name || 'That computer';
    if (route.place === 'computer') return `${who} runs on this computer. What you type does not leave it.`;
    const lead = route.place === 'network' ? `${who} is on your network.` : `${who} is reached over the internet.`;
    if (route.encrypted) return `${lead} What you type travels there over an encrypted connection.`;
    const readers = route.place === 'network' ? 'someone else on the same network' : 'anyone between this computer and it';
    return `${lead} The connection is not encrypted, so ${readers} could read what you type.`;
  }

  static sentence(route, name) {
    const place = PeerRouteText._place(route);
    const who = name || 'another computer';
    if (!place) return ` runs on ${who}.`;
    if (route.place === 'computer') return ` runs on ${who}, ${place.where}. Nothing you type leaves it.`;
    return ` runs on ${who}, ${place.where}. The connection is ${route.encrypted ? 'encrypted' : 'not encrypted'}.`;
  }

  static _place(route) {
    return route && PeerRouteText.PLACES[route.place] ? PeerRouteText.PLACES[route.place] : null;
  }
}
