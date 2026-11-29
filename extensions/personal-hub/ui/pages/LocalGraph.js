export default class LocalGraph {
  static NS = 'http://www.w3.org/2000/svg';
  static WIDTH = 320;
  static HEIGHT = 230;
  static RING = 82;
  static LABEL_CHARS = 16;
  static EDGE_LABEL_AT = 0.62;
  static ORDER = { context: 0, person: 1, me: 2 };

  static element(doc, graph, onOpen) {
    const svg = LocalGraph._svg(doc, 'svg', { viewBox: `0 0 ${LocalGraph.WIDTH} ${LocalGraph.HEIGHT}`, role: 'img', 'aria-label': 'Connections' });
    const places = LocalGraph._places(graph);
    for (const edge of graph.edges) LocalGraph._edge(doc, svg, edge, places);
    for (const node of graph.nodes) LocalGraph._node(doc, svg, node, places.get(node.id), onOpen);
    const box = doc.createElement('div');
    box.className = 'hub-pp-graph';
    box.appendChild(svg);
    if (graph.nodes.length < 2) box.appendChild(LocalGraph._caption(doc, 'Nothing connected yet.'));
    return box;
  }

  static _places(graph) {
    const cx = LocalGraph.WIDTH / 2;
    const cy = LocalGraph.HEIGHT / 2;
    const places = new Map();
    const center = graph.nodes.find((n) => n.center) || graph.nodes[0];
    if (center) places.set(center.id, { x: cx, y: cy });
    const ring = graph.nodes.filter((n) => n !== center).sort((a, b) => (LocalGraph.ORDER[a.type] ?? 9) - (LocalGraph.ORDER[b.type] ?? 9));
    ring.forEach((node, i) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / ring.length;
      places.set(node.id, { x: cx + LocalGraph.RING * 1.45 * Math.cos(angle), y: cy + LocalGraph.RING * Math.sin(angle) });
    });
    return places;
  }

  static _edge(doc, svg, edge, places) {
    const a = places.get(edge.from);
    const b = places.get(edge.to);
    if (!a || !b) return;
    const width = edge.kind === 'together' ? Math.min(3, 1 + Math.log2(edge.weight || 1) / 2) : 1;
    svg.appendChild(LocalGraph._svg(doc, 'line', { class: `ge k-${edge.kind}`, x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'stroke-width': width.toFixed(2) }));
    if (!edge.label) return;
    const at = LocalGraph.EDGE_LABEL_AT;
    const label = LocalGraph._svg(doc, 'text', { class: 'gel', x: a.x + (b.x - a.x) * at, y: a.y + (b.y - a.y) * at - 4, 'text-anchor': 'middle' });
    label.textContent = LocalGraph._short(edge.label);
    svg.appendChild(label);
  }

  static _node(doc, svg, node, place, onOpen) {
    if (!place) return;
    const group = LocalGraph._svg(doc, 'g', { class: `gn t-${node.type}${node.center ? ' is-center' : ''}`, tabindex: node.center ? null : '0', 'data-node': node.id });
    const size = node.center ? 9 : 6;
    const fill = node.type === 'context' ? (node.color || 'var(--hub-muted)') : 'var(--hub-selected)';
    const shape = node.type === 'context'
      ? LocalGraph._svg(doc, 'rect', { x: place.x - size, y: place.y - size, width: size * 2, height: size * 2, rx: 2, fill })
      : LocalGraph._svg(doc, 'circle', { cx: place.x, cy: place.y, r: size, fill, stroke: node.type === 'me' ? 'var(--hub-text)' : 'var(--hub-border-strong)', 'stroke-width': 1.5 });
    const title = LocalGraph._svg(doc, 'title', {});
    title.textContent = node.label;
    const label = LocalGraph._svg(doc, 'text', { class: 'gl', x: place.x, y: place.y + size + 12, 'text-anchor': 'middle' });
    label.textContent = LocalGraph._short(node.label);
    group.append(title, shape, label);
    if (!node.center && typeof onOpen === 'function') {
      group.addEventListener('click', () => onOpen(node));
      group.addEventListener('keydown', (e) => { if (e.key === 'Enter') onOpen(node); });
    }
    svg.appendChild(group);
  }

  static _caption(doc, text) {
    const caption = doc.createElement('div');
    caption.className = 'hub-pp-graph-key';
    caption.textContent = text;
    return caption;
  }

  static _short(text) {
    const s = String(text || '');
    return s.length > LocalGraph.LABEL_CHARS ? `${s.slice(0, LocalGraph.LABEL_CHARS - 1)}.` : s;
  }

  static _svg(doc, tag, attrs) {
    const el = doc.createElementNS(LocalGraph.NS, tag);
    for (const [key, value] of Object.entries(attrs)) if (value != null) el.setAttribute(key, String(value));
    return el;
  }
}
