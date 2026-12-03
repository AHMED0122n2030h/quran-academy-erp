import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const OWNER = (window.OWNER_EMAIL || "").toLowerCase();
export const app = initializeApp(window.FB_CONFIG);
export const auth = A.getAuth(app);
/* ذاكرة افتراضية بدل الكاش الدائم: الكاش الدائم (IndexedDB) بيفشل على بعض الموبايلات
   وفى وضع التصفح الخاص، ووقتها قراءة بيانات الحساب بعد الدخول بترجع خطأ. */
export const db = F.getFirestore(app);
export { A, F };

/* ---------- state ---------- */
export const S = { user: null, me: null, settings: {}, data: {}, unsub: [], route: "dashboard" };
export const ROLES = {
  admin: "مدير النظام",
  manager: "مدير المتجر",
  cashier: "كاشير",
  storekeeper: "أمين مخزن",
};
export const isAdmin = () => S.me && S.me.role === "admin";
export const isMgr = () => S.me && (S.me.role === "admin" || S.me.role === "manager");

/* ---------- helpers ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const num = (v) => { const n = parseFloat(String(v ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(",", ".")); return isFinite(n) ? n : 0; };
export const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const r3 = (n) => Math.round((n + Number.EPSILON) * 1000) / 1000;
export const fmt = (n, d = 2) => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: 0 });
export const money = (n) => fmt(n, 2) + " " + (S.settings.currency || "ج.م");
export const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
export const dstr = (ts) => { if (!ts) return ""; const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
export const tstr = (ts) => { if (!ts) return ""; const d = new Date(ts); return dstr(ts) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
export const addDays = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return dstr(d.getTime()); };
export const dayStart = (s) => new Date(s + "T00:00:00").getTime();
export const dayEnd = (s) => new Date(s + "T23:59:59.999").getTime();
export const by = (name, id) => (S.data[name] || []).find((x) => x.id === id);
export const errMsg = (e) => {
  const c = (e && (e.code || e.message)) || "";
  if (/permission-denied/.test(c)) return "ليس لديك صلاحية لهذه العملية";
  if (/unavailable|network/.test(c)) return "لا يوجد اتصال بالإنترنت";
  if (/wrong-password|invalid-credential|user-not-found|invalid-login/.test(c)) return "البريد أو كلمة المرور غير صحيحة";
  if (/too-many/.test(c)) return "محاولات كثيرة، حاول بعد قليل";
  if (/email-already/.test(c)) return "هذا البريد مستخدم بالفعل";
  if (/weak-password/.test(c)) return "كلمة المرور ضعيفة (6 أحرف على الأقل)";
  if (/popup-closed|cancelled-popup/.test(c)) return "تم إغلاق نافذة الدخول";
  return (e && e.message) || String(e);
};

export function icon(n) {
  const p = {
    user: '<circle cx="12" cy="8" r="3.7"/><path d="M4.8 20a7.2 7.2 0 0114.4 0"/>',
    lock: '<rect x="4.6" y="10.4" width="14.8" height="9.8" rx="2.6"/><path d="M8.2 10.4V8a3.8 3.8 0 017.6 0v2.4"/>',
    mail: '<rect x="3" y="5.2" width="18" height="13.6" rx="2.6"/><path d="M3.8 7.2l8.2 5.8 8.2-5.8"/>',
    plane: '<path d="M10.5 13.5L3 11l1-2 8 1.2L17 5c1-1 2.6-1.2 3-.8s.2 2-.8 3l-5.2 4.800L15 20l-2 1-2.500-7.500z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    bag: '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M4 13h16"/>',
    hotel: '<path d="M3 20V6a1 1 0 011-1h9a1 1 0 011 1v14M14 10h6a1 1 0 011 1v9M7 9h3M7 13h3M7 17h3M3 20h18"/>',
    ticket: '<path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
    wallet: '<path d="M3 7a2 2 0 012-2h13v4"/><path d="M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2z"/><circle cx="16.500" cy="14.500" r="1.200"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 7H6"/>',
    file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2.4.6 4 2.5 4 5"/>',
    knife: '<path d="M3 21l9-9"/><path d="M12 12L20 4c-5 0-10 1-12 5l-1 4z"/>',
    snow: '<path d="M12 2v20M4 6l16 12M20 6L4 18"/>',
    truck: '<path d="M2 6h11v10H2zM13 10h4l4 3v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1-1.8 2.5-1.8s2.5.8 2.5 1.8-1 1.6-2.5 2-2.5 1-2.5 2 1 1.8 2.5 1.8 2.5-.8 2.5-1.8"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.5 1.7-2 3-2s2.5.5 3 2M15 10h3M15 14h3"/>',
    chat: '<path d="M21 12a8 8 0 01-11.5 7.2L4 20l1-4.5A8 8 0 1121 12z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    log: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    save: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3"/>',
    out: '<path d="M9 4H5a2 2 0 00-2 2v12a2 2 0 002 2h4M16 8l4 4-4 4M20 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    store: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9c0 2 3 2 3 0s3-2 3 0 3 2 3 0 3-2 3 0 3 2 3 0M9 20v-6h6v6"/>',
    factory: '<path d="M3 21V9l5 3.5V9l5 3.5V9l5 3.5v8.5z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
    warehouse: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8M7 17h10"/>',
    sofa: '<path d="M5 11V8a3 3 0 013-3h8a3 3 0 013 3v3"/><path d="M3 13a2 2 0 014 0v1h10v-1a2 2 0 014 0v2a3 3 0 01-3 3H6a3 3 0 01-3-3z"/><path d="M6 18v2M18 18v2"/>',
    bell: '<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 004 0"/>',
  }[n] || "";
  return `<svg class="ic" viewBox="0 0 24 24">${p}</svg>`;
}
export const LOGO = `<img src="img/logo.png" alt="">`;
export const logoMark = () => `<div class="lgmark">${S.settings.logo ? `<img src="${S.settings.logo}" alt="">` : LOGO}</div>`;

/* ---------- UI ---------- */
export function toast(msg, kind = "") {
  const el = document.createElement("div");
  el.className = "toast " + kind; el.textContent = msg;
  $("#toast-root").appendChild(el);
  setTimeout(() => el.remove(), 3600);
}
let modalOpen = 0;
export const isModalOpen = () => modalOpen > 0;
export function modal(title, body, opts = {}) {
  const root = $("#modal-root");
  root.innerHTML = `<div class="modal ${opts.wide ? "wide" : ""}"><h3>${esc(title)}<button class="x" type="button" data-x>×</button></h3><div id="mb">${body}</div></div>`;
  root.classList.add("show"); modalOpen = 1;
  const close = () => { root.classList.remove("show"); root.innerHTML = ""; modalOpen = 0; if (opts.onClose) opts.onClose(); };
  $("[data-x]", root).onclick = close;
  root.onmousedown = (e) => { if (e.target === root && opts.dismiss !== false && !opts.sticky) close(); };
  return { root: $("#mb", root), close };
}
export const closeModal = () => { const r = $("#modal-root"); r.classList.remove("show"); r.innerHTML = ""; modalOpen = 0; };
export function confirmBox(msg, okLabel = "تأكيد") {
  return new Promise((res) => {
    const m = modal("تأكيد", `<p style="margin-bottom:6px">${esc(msg)}</p><div class="mf"><button class="btn btn-red" id="cy">${esc(okLabel)}</button><button class="btn btn-line" id="cn">إلغاء</button></div>`);
    $("#cy", m.root).onclick = () => { m.close(); res(true); };
    $("#cn", m.root).onclick = () => { m.close(); res(false); };
  });
}
export function ask(title, fields, vals = {}, okLabel = "حفظ") {
  return new Promise((res) => {
    const m = modal(title, `<form id="af">${formHTML(fields, vals)}<div class="mf"><button class="btn btn-p" type="submit">${esc(okLabel)}</button><button class="btn btn-line" type="button" data-c>إلغاء</button></div></form>`, { onClose: () => res(null) });
    bindForm(m.root);
    $("[data-c]", m.root).onclick = () => m.close();
    $("#af", m.root).onsubmit = (e) => {
      e.preventDefault();
      const f = $("#af", m.root); if (!f.reportValidity()) return;
      const v = readForm(f, fields);
      const close = $("#modal-root"); close.classList.remove("show"); close.innerHTML = ""; modalOpen = 0;
      res(v);
    };
  });
}

/* forms */
export function opts(f) { const o = typeof f.opts === "function" ? f.opts() : f.opts || []; return o.map((x) => (Array.isArray(x) ? x : [x, x])); }
export function formHTML(fields, v = {}) {
  let h = "";
  for (const f of fields) {
    const val = v[f.k] ?? f.def ?? "";
    let inp = "";
    if (f.t === "select") inp = `<select class="input" name="${f.k}" ${f.req ? "required" : ""}>${f.blank !== false ? '<option value="">—</option>' : ""}${opts(f).map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(val) ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>`;
    else if (f.t === "textarea") inp = `<textarea class="input" name="${f.k}">${esc(val)}</textarea>`;
    else if (f.t === "check") inp = `<label class="check"><input type="checkbox" name="${f.k}" ${val === true || val === "true" ? "checked" : ""}> ${esc(f.l)}</label>`;
    else if (f.t === "image") inp = `<div><img data-prev="${f.k}" src="${esc(val)}" style="max-height:80px;border-radius:8px;${val ? "" : "display:none"}"><input type="file" accept="image/*" data-img="${f.k}"><input type="hidden" name="${f.k}" value="${esc(val)}"></div>`;
    else inp = `<input class="input" name="${f.k}" type="${f.t === "number" ? "text" : f.t || "text"}" ${f.t === "number" ? 'inputmode="decimal"' : ""} value="${esc(val)}" ${f.req ? "required" : ""} ${f.ph ? `placeholder="${esc(f.ph)}"` : ""} ${f.ro ? "readonly" : ""} ${f.min ? `minlength="${f.min}"` : ""}>`;
    h += `<div class="field" ${f.w ? `style="grid-column:span ${f.w}"` : ""}>${f.t === "check" ? "" : `<label>${esc(f.l)}${f.req ? " *" : ""}</label>`}${inp}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ""}</div>`;
  }
  return `<div class="grid2">${h}</div>`;
}
export function bindForm(root) {
  $$("[data-img]", root).forEach((i) => (i.onchange = async () => {
    const f = i.files[0]; if (!f) return;
    const url = await compress(f, 420);
    $(`[name="${i.dataset.img}"]`, root).value = url;
    const p = $(`[data-prev="${i.dataset.img}"]`, root); p.src = url; p.style.display = "";
  }));
}
export function readForm(form, fields) {
  const o = {};
  for (const f of fields) {
    const el = form.elements[f.k]; if (!el) continue;
    if (f.t === "check") o[f.k] = el.checked;
    else if (f.t === "number") o[f.k] = num(el.value);
    else o[f.k] = String(el.value ?? "").trim();
  }
  return o;
}
export function compress(file, max = 420) {
  return new Promise((res, rej) => {
    const img = new Image(), r = new FileReader();
    r.onload = () => { img.src = r.result; };
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = rej; r.readAsDataURL(file);
  });
}
export function table(cols, rows, o = {}) {
  if (!rows.length) return `<div class="empty">${o.empty || "لا توجد بيانات"}</div>`;
  return `<div class="tw"><table><thead><tr>${cols.map((c) => `<th class="${c.n ? "n" : ""}">${esc(c.t)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${cols.map((c) => `<td class="${c.n ? "n" : ""}">${c.f ? c.f(r) : esc(r[c.k] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
export const badge = (t, k = "") => `<span class="badge ${k ? "b-" + k : ""}">${esc(t)}</span>`;
export function csv(name, head, rows) {
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const t = "\ufeff" + [head, ...rows].map((r) => r.map(q).join(",")).join("\r\n");
  download(name, t, "text/csv;charset=utf-8");
}
export function download(name, text, type = "application/json") {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export function printHTML(html) {
  const r = $("#print-root"); r.innerHTML = html; r.classList.add("show");
  setTimeout(() => { window.print(); setTimeout(() => { r.classList.remove("show"); r.innerHTML = ""; }, 400); }, 150);
}
export function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  text = text.replace(/^\ufeff/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === "," || c === ";" || c === "\t") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c !== "\r") cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

/* ---------- data ---------- */
export const col = (n) => F.collection(db, n);
export const ref = (n, id) => F.doc(db, n, id);
export const clean = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));
export async function audit(action, entity, refId, note) {
  try { await F.addDoc(col("audit"), { ts: Date.now(), uid: S.user.uid, name: (S.me && S.me.name) || S.user.email, action, entity, ref: refId || "", note: note || "" }); } catch (e) { console.warn(e); }
}
export async function add(name, data, note) {
  const d = { ...clean(data), ts: data.ts || Date.now(), by: S.user.uid, byName: S.me.name };
  const r = await F.addDoc(col(name), d); audit("إضافة", name, r.id, note || d.name || d.no || ""); return r.id;
}
export async function upd(name, id, data, note) { await F.updateDoc(ref(name, id), { ...clean(data), updatedAt: Date.now() }); audit("تعديل", name, id, note || data.name || ""); }
export async function del(name, id, note) { await F.deleteDoc(ref(name, id)); audit("حذف", name, id, note || ""); }
export async function list(name, ...cons) { const s = await F.getDocs(F.query(col(name), ...cons)); return s.docs.map((d) => ({ id: d.id, ...d.data() })); }
export async function nextNo(name, prefix) {
  const r = ref("counters", name);
  const n = await F.runTransaction(db, async (tx) => { const s = await tx.get(r); const n = (s.exists() ? s.data().n : 0) + 1; tx.set(r, { n }); return n; });
  return prefix + String(n).padStart(5, "0");
}
let rtimer;
export function bump() { clearTimeout(rtimer); rtimer = setTimeout(() => window.dispatchEvent(new Event("qa-data")), 120); }
export function live(name, ...cons) {
  const u = F.onSnapshot(F.query(col(name), ...cons), (s) => { S.data[name] = s.docs.map((d) => ({ id: d.id, ...d.data() })); bump(); }, (e) => console.warn("live", name, e.code));
  S.unsub.push(u);
}
export function stopLive() { S.unsub.forEach((u) => u()); S.unsub = []; S.data = {}; }

/* staff accounts: create through a secondary app so the admin stays signed in */
export async function createStaffAccount(email, password) {
  const sec = initializeApp(window.FB_CONFIG, "sec" + Date.now());
  try {
    const a2 = A.getAuth(sec);
    const c = await A.createUserWithEmailAndPassword(a2, email, password);
    const uid = c.user.uid; await A.signOut(a2); return uid;
  } finally { await deleteApp(sec); }
}

