// A small schematic-drawing kit shared by the Joukowsky and Tideline workbenches. A sheet collects wires, symbols
// and text and returns one inline SVG (styled by schematic.css). Two-terminal symbols are 40 units long: draw one
// at its centre with a direction (r, d, l, u = terminal 1 → terminal 2) and it returns both terminal points, so
// wires can be run between them. Everything is on a 10-unit grid by convention.
const n1 = (v) => +(+v).toFixed(1);
const escT = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const ANG = { r: 0, d: 90, l: 180, u: 270 }, VEC = { r: [1, 0], d: [0, 1], l: [-1, 0], u: [0, -1] };

// canonical drawings: horizontal, centred on the origin, terminal 1 at (-20, 0) and terminal 2 at (20, 0)
const SYM = {
  res: '<path d="M-20 0H-12l2-5 4 10 4-10 4 10 4-10 4 10 2-5H20"/>',
  cap: '<path d="M-20 0H-3M-3-9V9M3-9V9M3 0H20"/>',
  ecap: '<path d="M-20 0H-3M-3-9V9M3 0H20"/><path d="M6-9Q1 0 6 9"/><path d="M-12-8v6M-15-5h6" class="thin"/>',
  ind: '<path d="M-20 0H-12a4 4 0 0 1 8 0a4 4 0 0 1 8 0a4 4 0 0 1 8 0H20"/>',
  diode: '<path d="M-20 0H-6M6 0H20M6-7V7"/><path d="M-6-7L6 0L-6 7Z" class="fillsym"/>',
  fuse: '<path d="M-20 0H20"/><rect x="-11" y="-5" width="22" height="10" class="open"/>',
  sw: '<path d="M-20 0H-9M9 0H20M-9 0L8-9"/><circle cx="-9" cy="0" r="2" class="node"/><circle cx="9" cy="0" r="2" class="node"/>',
  batt: '<path d="M-20 0H-9M-9-10V10M-3-5V5M3-10V10M9-5V5M9 0H20"/><path d="M-16-9v6M-19-6h6" class="thin"/>',
  pv: '<path d="M-20 0H-12M12 0H20"/><rect x="-12" y="-9" width="24" height="18" class="open"/><path d="M-12-9L0 0L-12 9" class="thin"/>',
};

export function sheet(w, h, label, title) {
  const wires = [], syms = [], texts = [];
  const text = (x, y, s, o = {}) => {
    texts.push(`<text x="${n1(x)}" y="${n1(y)}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${n1(x)} ${n1(y)})"` : ''}>${escT(s)}</text>`);
  };
  const two = (kind) => (x, y, dir = 'r', name = '', val = '', o = {}) => {
    const [dx, dy] = VEC[dir];
    syms.push(`<g class="sy${o.c ? ' ' + o.c : ''}" transform="translate(${x} ${y})${ANG[dir] ? ` rotate(${ANG[dir]})` : ''}">${SYM[kind]}</g>`);
    if (dx) { if (name) text(x, y - (o.far || 13), name, { a: 'middle', c: 'ttl' }); if (val) text(x, y + (o.far || 13) + 8, val, { a: 'middle', c: o.vc || '' }); }
    else {
      const sd = o.side === 'l' ? -1 : 1, a = sd < 0 ? 'end' : 'start';
      if (name) text(x + sd * 14, y + (val ? -2 : 4), name, { a, c: 'ttl' });
      if (val) text(x + sd * 14, y + (name ? 10 : 4), val, { a, c: o.vc || '' });
    }
    return [[x - 20 * dx, y - 20 * dy], [x + 20 * dx, y + 20 * dy]];
  };
  const S = {
    text,
    // wire(class, [x, y], [x, y], ...): pw = power +, ng = power return, lv = low-voltage supply, sg = signal, ph = motor phase / RF
    wire(cls, ...pts) { wires.push(`<path class="${cls}" d="M${pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')}"/>`); return S; },
    dot(x, y, cls = '') { syms.push(`<circle cx="${n1(x)}" cy="${n1(y)}" r="2.6" class="dot ${cls}"/>`); return S; },
    res: two('res'), cap: two('cap'), ecap: two('ecap'), ind: two('ind'), diode: two('diode'), fuse: two('fuse'), sw: two('sw'), batt: two('batt'), pv: two('pv'),
    gnd(x, y, kind = '') {
      syms.push(kind === 'chassis'
        ? `<path class="sy" d="M${x} ${y}v6M${x - 8} ${y + 6}h16M${x - 8} ${y + 6}l-3 6M${x} ${y + 6}l-3 6M${x + 8} ${y + 6}l-3 6"/>`
        : `<path class="sy" d="M${x} ${y}v6M${x - 8} ${y + 6}h16M${x - 5} ${y + 9.5}h10M${x - 2} ${y + 13}h4"/>`);
      return S;
    },
    // n-channel MOSFET with body diode; drain up, source down, gate to the left
    fet(x, y, name = '') {
      syms.push(`<g class="sy" transform="translate(${x} ${y})"><path d="M0-20V-8H-6M-6 8H0V20M-6-11V11M-10-8V8M-20 0H-10M0-14H10V-4M10 4V14H0M5-4H15"/><path d="M5 4L15 4L10-4Z" class="fillsym"/></g>`);
      if (name) text(x + 20, y + 4, name, { c: 'ttl' });
      return { d: [x, y - 20], s: [x, y + 20], g: [x - 20, y] };
    },
    // amplifier triangle pointing r or l
    amp(x, y, dir = 'r', name = '', val = '') {
      const k = dir === 'l' ? -1 : 1;
      syms.push(`<path class="sy open" d="M${x - 16 * k} ${y - 16}L${x + 16 * k} ${y}L${x - 16 * k} ${y + 16}Z"/>`);
      if (name) text(x, y - 22, name, { a: 'middle', c: 'ttl' });
      if (val) text(x, y + 30, val, { a: 'middle' });
      return [[x - 16 * k, y], [x + 16 * k, y]];
    },
    motor(x, y, r = 22, t = 'M', s = '3~') {
      syms.push(`<circle cx="${x}" cy="${y}" r="${r}" class="sy open"/>`);
      text(x, y + (s ? 1 : 4), t, { a: 'middle', c: 'ttl' }); if (s) text(x, y + 12, s, { a: 'middle' });
      return S;
    },
    circ(x, y, r = 18) {   // RF circulator
      syms.push(`<circle cx="${x}" cy="${y}" r="${r}" class="sy open"/><path class="sy thin" d="M${x - 8} ${y + 3}a9 9 0 1 1 13 5"/><path class="sy fillsym" d="M${x + 8} ${y + 4}l-4 6-3-5z"/>`);
      return S;
    },
    antenna(x, y) { syms.push(`<path class="sy" d="M${x} ${y}h14M${x + 14} ${y - 12}v24M${x + 14} ${y - 12}l12-8M${x + 14} ${y + 12}l12 8M${x + 14} ${y}h14"/>`); return S; },
    arrow(x, y, dir = 'r', cls = 'sg') {
      const a = ANG[dir];
      syms.push(`<path class="arrow ${cls}" transform="translate(${x} ${y}) rotate(${a})" d="M0 0L-7-4V4Z"/>`); return S;
    },
    // box(x, y, w, h, title, [sub lines], { c: extra class, top: true to put the title at the top (when it has pins) })
    box(x, y, bw, bh, t = '', subs = [], o = {}) {
      syms.push(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="3" class="bx${o.c ? ' ' + o.c : ''}"/>`);
      const lines = [t, ...subs].filter((v) => v !== ''), y0 = o.top ? y + 15 : y + bh / 2 - (lines.length - 1) * 6 + 4;
      lines.forEach((ln, i) => text(x + bw / 2 + (o.dx || 0), y0 + i * 12, ln, { a: 'middle', c: i === 0 && t ? 'ttl' : '' }));
      return { x, y, w: bw, h: bh, l: x, r: x + bw, t: y, b: y + bh, cx: x + bw / 2, cy: y + bh / 2 };
    },
    frame(x, y, fw, fh, t = '') {   // dashed outline grouping several parts
      syms.push(`<rect x="${x}" y="${y}" width="${fw}" height="${fh}" rx="4" class="frame"/>`);
      if (t) text(x + 6, y - 5, t, { c: 'grp' });
      return S;
    },
    pin(x, y, name, side = 'l', num = '') {   // a named pin on a box edge; returns its point
      text(x + (side === 'l' ? 6 : -6), y + 3.5, name, { a: side === 'l' ? 'start' : 'end', c: 'pin' });
      if (num !== '') text(x + (side === 'l' ? -5 : 5), y - 4, num, { a: side === 'l' ? 'end' : 'start', c: 'num' });
      return [x, y];
    },
    note(x, y, lines, cls = '') { lines.forEach((ln, i) => text(x, y + i * 13, ln, { c: cls })); return S; },
    legend(x, y, items) {   // [['pw', 'battery +'], ...]
      let cx = x;
      for (const [cls, lbl] of items) { wires.push(`<path class="${cls}" d="M${cx} ${y}h22"/>`); text(cx + 27, y + 3.5, lbl); cx += 27 + lbl.length * 6.1 + 18; }
      return S;
    },
    out() {
      const tb = title ? `<g class="tb"><path d="M${w - 250} ${h - 26}H${w - 8}V${h - 8}H${w - 250}Z" class="frame solid"/><text x="${w - 244}" y="${h - 13.5}" class="grp">${escT(title)}</text></g>` : '';
      return `<div class="sch-wrap"><svg viewBox="0 0 ${w} ${h}" class="sch" style="min-width:${Math.round(w * .78)}px" role="img" aria-label="${escT(label).replace(/"/g, '&quot;')}"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" class="border"/>${wires.join('')}${syms.join('')}${texts.join('')}${tb}</svg></div>`;
    },
  };
  return S;
}
