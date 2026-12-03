import { esc, fmt } from "./core.js";
const P = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11l2-8H6"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
  warehouse: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8M7 17h10"/>',
  factory: '<path d="M3 21V9l5 3.5V9l5 3.5V9l5 3.5v8.5z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
  sofa: '<path d="M5 11V8a3 3 0 013-3h8a3 3 0 013 3v3"/><path d="M3 13a2 2 0 014 0v1h10v-1a2 2 0 014 0v2a3 3 0 01-3 3H6a3 3 0 01-3-3z"/><path d="M6 18v2M18 18v2"/>',
  truck: '<path d="M2 6h11v10H2zM13 10h4l4 3v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  users: '<circle cx="9" cy="8" r="3.400"/><path d="M2.500 20c0-3.400 2.900-5.800 6.500-5.800s6.500 2.400 6.500 5.800"/><path d="M16 5a3.400 3.400 0 010 6.400M18 14.400c2 .7 3.500 2.400 3.500 5.600"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
  bell: '<path d="M6 9a6 6 0 0112 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20a2 2 0 004 0"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  cal: '<rect x="3.500" y="5" width="17" height="15" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4M8 14h2M13 14h3"/>',
  coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.700 3 3 7 3s7-1.300 7-3V7M5 12v5c0 1.700 3 3 7 3s7-1.300 7-3v-5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/>', out: '<path d="M9 4H5a2 2 0 00-2 2v12a2 2 0 002 2h4M16 8l4 4-4 4M20 12H9"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', dl: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3"/>',
  user: '<circle cx="12" cy="8" r="3.700"/><path d="M4.800 20a7.200 7.200 0 0114.400 0"/>',
  lock: '<rect x="4.600" y="10.400" width="14.800" height="9.800" rx="2.600"/><path d="M8.200 10.400V8a3.800 3.800 0 017.600 0v2.400"/>',
  check: '<path d="M5 12l5 5 9-10"/>', warn: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/>',
  arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
};
export const I = (n) => `<svg class="ic" viewBox="0 0 24 24">${P[n] || ""}</svg>`;
export const AR_M = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
export const AR_D = ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
export const longDate = (s) => { const d = new Date(s + "T12:00:00"); return `${AR_D[d.getDay()]}، ${d.getDate()} ${AR_M[d.getMonth()]} ${d.getFullYear()}`; };
export const time12 = (t) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "م" : "ص"}`; };
export const kfmt = (n) => { n = Math.round(n || 0); return n >= 1000 ? Math.round(n / 100) / 10 + "K" : String(n); };

export function areaChart(labels, vals) {
  const W = 560, H = 240, L = 46, R = 16, T = 44, B = 30;
  const max = Math.max(1, ...vals), top = Math.ceil(max / 50000) * 50000 || 50000, step = top / 4;
  const y = (v) => T + (H - T - B) * (1 - v / top);
  const px = (i) => W - R - (W - L - R) * (i / Math.max(1, vals.length - 1));
  const P2 = vals.map((v, i) => [px(i), y(v)]);
  let d = `M${P2[0][0]},${P2[0][1]}`;
  for (let i = 1; i < P2.length; i++) { const [x0, y0] = P2[i - 1], [x1, y1] = P2[i], cx = (x0 + x1) / 2; d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`; }
  const area = d + ` L${P2[P2.length - 1][0]},${H - B} L${P2[0][0]},${H - B} Z`;
  let g = "";
  for (let k = 0; k <= 4; k++) { const v = step * k; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v ? kfmt(v) : 0}</text>`; }
  const xs = P2.map((p, i) => `<text x="${p[0]}" y="${H - 8}" text-anchor="middle">${esc(labels[i])}</text>`).join("");
  const last = P2[0], tx = Math.max(L + 46, Math.min(W - 56, last[0]));
  return `<svg class="area" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e01e2b" stop-opacity=".34"/><stop offset="1" stop-color="#e01e2b" stop-opacity="0"/></linearGradient></defs><g class="ax">${g}${xs}</g><path d="${area}" fill="url(#ag)"/><path d="${d}" fill="none" stroke="#e01e2b" stroke-width="2.500"/>${P2.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.800" fill="#fff" stroke="#e01e2b" stroke-width="2"/>`).join("")}
  <g><rect x="${tx - 47}" y="${last[1] - 42}" width="94" height="30" rx="9" fill="#c8102e"/><text x="${tx}" y="${last[1] - 22}" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700" class="tb">${fmt(vals[0], 0)} ج.م</text><circle cx="${last[0]}" cy="${last[1]}" r="6" fill="#fff" stroke="#c8102e" stroke-width="3"/></g></svg>`;
}
export function donut(parts, centerTop, centerBot) {
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1, r = 56, c = 2 * Math.PI * r; let o = 0;
  const segs = parts.map((p) => { const len = c * p.v / tot; const s = `<circle r="${r}" cx="80" cy="80" fill="none" stroke="${p.c}" stroke-width="21" stroke-dasharray="${Math.max(0, len - 2)} ${c - len + 2}" stroke-dashoffset="${-o}" transform="rotate(-90 80 80)"/>`; o += len; return s; }).join("");
  return `<svg viewBox="0 0 160 160" class="dn"><circle r="${r}" cx="80" cy="80" fill="none" stroke="#f0f1f4" stroke-width="21"/>${segs}<text x="80" y="84" text-anchor="middle" font-size="27" font-weight="800" fill="#181b21">${centerTop}</text><text x="80" y="104" text-anchor="middle" font-size="12" fill="#7c8590">${centerBot}</text></svg>`;
}
export function bars(labels, vals, h = 190) {
  const max = Math.max(1, ...vals), n = vals.length, W = 460, bw = Math.min(36, (W - 20) / n - 10);
  return `<svg class="bars" viewBox="0 0 ${W} ${h}"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f02833"/><stop offset="1" stop-color="#f6c8cb"/></linearGradient></defs>${vals.map((v, i) => { const bh = (h - 46) * v / max, bx = W - 16 - (i + .5) * ((W - 24) / n) - bw / 2; return `<rect x="${bx}" y="${h - 24 - bh}" width="${bw}" height="${Math.max(2, bh)}" rx="6" fill="url(#bg)"/><text x="${bx + bw / 2}" y="${h - 8}" text-anchor="middle">${esc(labels[i])}</text><text x="${bx + bw / 2}" y="${h - 28 - bh}" text-anchor="middle">${kfmt(v)}</text>`; }).join("")}</svg>`;
}
