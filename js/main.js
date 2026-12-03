import { S, A, F, auth, ref, $, $$, esc, toast, errMsg, live, stopLive, fmt, num, today, add, upd, del, ask, modal, confirmBox, csv, download, isModalOpen, createStaffAccount, printHTML } from "./core.js";
import { I } from "./ui.js";

/* ================= الأساسيات ================= */
const DEMO = { email: "demo@demo.com", password: "Demo@2026" };
const D = (n) => S.data[n] || [];
const sum = (a, f) => a.reduce((s, x) => s + num(f(x)), 0);
const ROLES = { admin: "مدير الأكاديمية", supervisor: "مشرف", teacher: "شيخ / معلم", accountant: "محاسب" };
const PG = {}, Q = {}, PER = 12;
const has = (q, ...f) => !q || f.some((x) => String(x || "").toLowerCase().includes(q.toLowerCase()));
const pager = (key, total, per = PER) => { const pages = Math.ceil(total / per); if (pages <= 1) return ""; const p = Math.min(PG[key] || 1, pages); let a = Math.max(1, Math.min(p - 3, pages - 6)), b = Math.min(pages, a + 6), h = ""; for (let i = a; i <= b; i++) h += `<button data-pg="${key}:${i}" class="${i === p ? "on" : ""}">${i}</button>`; return `<div class="pager">${h}</div>`; };
const slice = (key, rows, per = PER) => { const pages = Math.ceil(rows.length / per) || 1; const p = Math.min(PG[key] || 1, pages); return rows.slice((p - 1) * per, p * per); };
const pill = (cls, t) => `<span class="pill ${cls}">${t}</span>`;
const stp = (m, k) => { const x = m[k]; return x ? pill(x[1], x[0]) : pill("s-x", esc(k || "")); };
const cur = () => S.settings.currency || "ج.م";
const money = (v) => fmt(v, 0) + " " + cur();
const nowT = () => new Date().getTime();
const AR_MON = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const monKey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
const monLabel = (k) => { const p = String(k).split("-"); return (AR_MON[+p[1] - 1] || "") + " " + p[0]; };
const dAr = (s) => { if (!s) return ""; const d = new Date(String(s).length <= 10 ? s + "T12:00:00" : s); return d.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); };
const lastMonths = (n = 6) => { const out = [], d = new Date(); for (let i = n - 1; i >= 0; i--) out.push(monKey(new Date(d.getFullYear(), d.getMonth() - i, 1))); return out; };
const ago = (t) => { const m = Math.max(1, Math.round((nowT() - t) / 60000)); if (m < 60) return `منذ ${m} دقيقة`; const h = Math.round(m / 60); if (h < 24) return `منذ ${h} ساعة`; const d = Math.round(h / 24); return `منذ ${d} يوم`; };

const SST = { active: ["منتظم", "s-g"], paused: ["موقوف", "s-o"], graduated: ["متخرج", "s-b"] };
const TST = { active: ["على رأس العمل", "s-g"], leave: ["إجازة", "s-o"], off: ["متوقف", "s-x"] };
const CST = { open: ["مفتوحة", "s-g"], full: ["مكتملة", "s-o"], closed: ["مغلقة", "s-x"] };
const MTY = { hifz: ["حفظ جديد", "s-g"], rev: ["مراجعة", "s-b"], fix: ["تثبيت", "s-p"] };
const GRD = { excellent: ["ممتاز", "s-g"], vgood: ["جيد جداً", "s-b"], good: ["جيد", "s-o"], again: ["إعادة", "s-r"] };
const AST = { present: ["حاضر", "s-g"], absent: ["غائب", "s-r"], late: ["متأخر", "s-o"], excused: ["بعذر", "s-b"] };
const FST = { paid: ["مسدد", "s-g"], partial: ["جزئي", "s-o"], due: ["غير مسدد", "s-r"] };
const ETY = { hifz: ["اختبار حفظ", "s-g"], tajweed: ["تجويد", "s-b"], tilawa: ["تلاوة", "s-p"] };
const LV = [["p", "تمهيدي"], ["l1", "المستوى الأول"], ["l2", "المستوى الثاني"], ["l3", "المستوى الثالث"], ["l4", "المستوى الرابع"], ["l5", "المستوى الخامس"], ["l6", "المستوى السادس"]];
const lvName = (k) => (LV.find((x) => x[0] === k) || [0, k || ""])[1];
const DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

async function logOp(text, kind) { try { await add("qa_ops", { text, kind, at: nowT() }, text); } catch (e) { /* */ } }

/* ================= الأيقونات ================= */
const KI = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8"/><path d="M16 5a3.4 3.4 0 010 6.4M18 14.4c2 .7 3.5 2.8 3.5 5.6"/>',
  user: '<circle cx="12" cy="8" r="3.7"/><path d="M4.8 20a7.2 7.2 0 0114.4 0"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H11v17H6.5A2.5 2.5 0 004 22.5z"/><path d="M20 5.5A2.5 2.5 0 0017.5 3H13v17h4.5A2.5 2.5 0 0120 22.5z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3 3 7 3s7-1.3 7-3v-5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  mosque: '<path d="M12 3c2.5 2 4 3.6 4 5.6 0 1.2-.8 2-2 2.4h-4c-1.2-.4-2-1.2-2-2.4C8 6.6 9.5 5 12 3z"/><path d="M4 21V13a3 3 0 013-3h10a3 3 0 013 3v8"/><path d="M4 21h16M9 21v-5a3 3 0 016 0v5"/>',
  star: '<path d="M12 3l2.4 5.2 5.6.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.6L4 8.9l5.6-.7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  fire: '<path d="M12 2c3 4 6 5.5 6 9.5A6 6 0 016 11.5C6 7.5 9 6 12 2z"/><path d="M12 22a3 3 0 003-3c0-2-3-3.5-3-6 0 2.5-3 4-3 6a3 3 0 003 3z"/>',
  bell: '<path d="M6 9a6 6 0 0112 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20a2 2 0 004 0"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/>',
};
const ic = (n) => (KI[n] ? `<svg class="ic" viewBox="0 0 24 24">${KI[n]}</svg>` : I(n));

/* ================= تسجيل الدخول ================= */
function showLogin(msg) {
  stopLive();
  $("#app").innerHTML = `<div class="login"><div class="lbox"><div class="lside"><img src="img/logo.svg" alt="أكاديمية الفرقان"><h2>أكاديمية <span>الفرقان</span></h2><p>نظام متكامل لإدارة الأكاديمية القرآنية: الطلاب، الشيوخ، الحلقات، الحفظ والمراجعة، الحضور، الاشتراكات، الاختبارات والتقارير.</p><div class="ayah">﴿وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا﴾</div></div>
  <form class="lform" id="lf"><h1>تسجيل الدخول</h1><div class="sub">مرحباً بك في نظام أكاديمية الفرقان</div>
  <div class="inp">${I("user")}<input class="input" name="email" type="email" placeholder="البريد الإلكتروني" required autocomplete="username"></div>
  <div class="inp">${I("lock")}<input class="input" name="password" type="password" placeholder="كلمة المرور" required autocomplete="current-password"></div>
  <div class="lerr" id="lerr">${esc(msg || "")}</div><button class="btn btn-p btn-block" type="submit">دخول ${I("arrow")}</button>
  <div class="demo"><b>حساب تجريبي للعرض</b><div class="dr"><span>${DEMO.email}</span><span>${DEMO.password}</span></div><button class="btn btn-sm" type="button" id="fill">تعبئة تلقائية</button></div></form></div></div>`;
  const f = $("#lf");
  $("#fill").onclick = () => { f.email.value = DEMO.email; f.password.value = DEMO.password; };
  f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; $("#lerr").textContent = ""; try { await A.signInWithEmailAndPassword(auth, f.email.value.trim(), f.password.value); } catch (x) { b.disabled = false; $("#lerr").textContent = /invalid|wrong|credential|user-not/i.test(x.code + x.message) ? "البريد أو كلمة المرور غير صحيحة" : errMsg(x); } };
}

/* ================= الهيكل ================= */
const NAV = [["dashboard", "الرئيسية", "home"], ["students", "الطلاب", "users"], ["teachers", "الشيوخ والمعلمون", "user"], ["circles", "الحلقات", "mosque"], ["mem", "الحفظ والمراجعة", "book"], ["att", "الحضور والغياب", "cal"], ["fees", "الاشتراكات", "coin"], ["exams", "الاختبارات", "check"], ["reports", "التقارير", "chart"], ["settings", "الإعدادات", "gear"]];
const COLS = ["qa_students", "qa_teachers", "qa_circles", "qa_mem", "qa_att", "qa_fees", "qa_exams", "qa_ops"];
const dateAr = () => new Date().toLocaleDateString("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const clock = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
let clk;
function startApp() {
  stopLive();
  COLS.forEach((c) => live(c));
  if (S.me.role === "admin") live("users");
  $("#app").innerHTML = `<div class="app"><aside class="side" id="side"><div class="brand"><img src="img/logo.svg" alt=""><b>أكاديمية الفرقان</b><small>QURAN ACADEMY ERP</small></div>
  <nav class="nav" id="nav">${NAV.map(([k, t, i]) => `<a href="#/${k}" data-k="${k}">${ic(i)}<span>${t}</span></a>`).join("")}</nav>
  <button class="lout" id="lo">${I("out")}<span>تسجيل الخروج</span></button></aside>
  <div class="mw"><header class="tb"><button class="ib mb" id="mb">${I("menu")}</button>
  <div class="gs">${I("search")}<input id="gs" placeholder="ابحث عن طالب أو حلقة ..." autocomplete="off"></div><span class="sep"></span>
  <div class="dt">${ic("cal")}<span>${dateAr()}</span></div><span class="sep"></span>
  <button class="ib" id="fs">${ic("full")}</button><span class="sep"></span>
  <button class="ib bellw" id="bell">${I("bell")}<em id="bn">0</em></button><span class="sep"></span>
  <button class="ib" id="dk">${ic("moon")}</button><span class="sep"></span><button class="ib" id="gr">${ic("gear")}</button></header>
  <main class="main"><div id="page"></div></main>
  <footer class="ft"><span class="fr"><i class="on"></i>متصل الآن</span><span>نظام إدارة الأكاديمية القرآنية</span><span dir="ltr" id="clk">${clock()}</span><span class="fl">Al-Furqan Academy ERP v1.0.0</span></footer></div></div>`;
  $("#mb").onclick = () => $("#side").classList.toggle("open");
  $("#lo").onclick = () => A.signOut(auth);
  $("#bell").onclick = bellModal;
  $("#gr").onclick = () => { location.hash = "#/settings"; };
  $("#fs").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); };
  $("#dk").onclick = () => { document.documentElement.classList.toggle("dk"); try { localStorage.qadk = document.documentElement.classList.contains("dk") ? "1" : ""; } catch (e) { /* */ } };
  $("#gs").onkeydown = (e) => { if (e.key === "Enter") { Q.students = e.target.value; PG.students = 1; if (location.hash === "#/students") render(); else location.hash = "#/students"; } };
  clearInterval(clk); clk = setInterval(() => { const c = $("#clk"); if (c) c.textContent = clock(); }, 1000);
  route();
}
function notifs() {
  const o = [], mk = monKey();
  const due = D("qa_fees").filter((f) => f.month === mk && f.status !== "paid");
  if (due.length) o.push([`${due.length} اشتراك غير مسدد لشهر ${monLabel(mk)}`, `المتأخر ${money(sum(due, (f) => num(f.amount) - num(f.paid)))}`, "#fees"]);
  D("qa_circles").filter((c) => c.status === "open" && !D("qa_teachers").find((t) => t.id === c.teacherId)).slice(0, 2).forEach((c) => o.push([`حلقة بدون شيخ: ${c.name}`, "يجب تعيين معلم للحلقة", "#circles"]));
  const pend = D("qa_exams").filter((e) => !num(e.score));
  if (pend.length) o.push([`${pend.length} اختبار بدون نتيجة`, "سجّل درجات الاختبارات", "#exams"]);
  return o;
}
function bellModal() {
  const it = notifs();
  const m = modal("الإشعارات", it.length ? `<div class="act">${it.map(([t, s, h]) => `<a data-h="${h}"><b>${esc(t)}</b><small>${esc(s)}</small></a>`).join("")}</div>` : '<div class="empty">لا توجد إشعارات</div>');
  $$("a[data-h]", m.root).forEach((a) => (a.onclick = () => { location.hash = a.dataset.h.replace(/^#/, ""); m.close(); }));
}
function route() {
  if (!S.me) return;
  const k = (location.hash || "#/dashboard").replace(/^#\//, "").split("/")[0] || "dashboard";
  S.route = PAGES[k] ? k : "dashboard"; $("#side").classList.remove("open"); render();
}
let rt;
function render() {
  const p = $("#page"); if (!p) return;
  $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.k === S.route));
  const bn = $("#bn"); if (bn) { const n = Math.min(9, notifs().length); bn.textContent = n; bn.style.display = n ? "" : "none"; }
  const pg = PAGES[S.route]; p.innerHTML = pg.r(); if (pg.b) pg.b(p);
  $$("[data-pg]", p).forEach((b) => (b.onclick = () => { const k2 = b.dataset.pg.split(":")[0], n = +b.dataset.pg.split(":")[1]; PG[k2] = n; render(); }));
  $$("[data-q]", p).forEach((i) => (i.oninput = () => { Q[i.dataset.q] = i.value; PG[i.dataset.q] = 1; const pos = i.selectionStart; clearTimeout(rt); rt = setTimeout(() => { render(); const n = $(`[data-q="${i.dataset.q}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* */ } } }, 250); }));
}
window.addEventListener("hashchange", route);
window.addEventListener("qa-data", () => { if (isModalOpen()) return void setTimeout(() => window.dispatchEvent(new Event("qa-data")), 700); const a = document.activeElement; if (a && a.closest && a.closest("#page") && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; render(); });

/* ================= أدوات ================= */
const opt = (coll, f = (x) => x.name) => () => D(coll).map((x) => [x.id, f(x)]);
const link = (id, coll) => (D(coll).find((x) => x.id === id) || {}).name || "";
const acts = (k, id) => `<span class="acts"><button class="ib sm" data-edit="${k}:${id}">${I("edit")}</button><button class="ib sm red" data-del="${k}:${id}">${I("trash")}</button></span>`;
const head = (t, ico, extra = "") => `<div class="phead"><h1><span class="pi">${ic(ico)}</span>${t}</h1><span class="sp"></span>${extra}</div>`;
const mini = (a) => `<div class="mini">${a.map(([l, v]) => `<div class="mk"><small>${l}</small><b>${v}</b></div>`).join("")}</div>`;
const tabsH = (key, list, c) => `<div class="tabs">${list.map(([k, l]) => `<button data-t="${key}:${k}" class="${c === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
/* ================= الكيانات العامة ================= */
const lvOpts = LV;
const optS = (coll, f = (x) => x.name) => () => D(coll).map((x) => [x.id, f(x)]);
const ENT = {
  student: {
    c: "qa_students", one: "طالب", add: "طالب جديد", keys: ["name", "code", "guardian", "phone"], empty: "لا يوجد طلاب بعد",
    sort: (a, b) => String(a.name).localeCompare(String(b.name), "ar"),
    f: () => [{ k: "name", l: "اسم الطالب", req: 1, w: 2 }, { k: "code", l: "كود الطالب", ph: "ST-001" }, { k: "age", l: "السن", t: "number" }, { k: "guardian", l: "ولي الأمر", req: 1 }, { k: "phone", l: "هاتف الطالب" }, { k: "guardianPhone", l: "هاتف ولي الأمر" }, { k: "circleId", l: "الحلقة", t: "select", opts: optS("qa_circles") }, { k: "level", l: "المستوى", t: "select", blank: false, opts: lvOpts, def: "l1" }, { k: "joinDate", l: "تاريخ الالتحاق", t: "date", def: today() }, { k: "fee", l: "الاشتراك الشهري", t: "number", def: 300 }, { k: "status", l: "الحالة", t: "select", blank: false, opts: Object.entries(SST).map(([k, v]) => [k, v[0]]), def: "active" }, { k: "note", l: "ملاحظات", t: "textarea", w: 2 }],
    cols: ["الطالب", "الحلقة", "المستوى", "ولي الأمر", "الهاتف", "الاشتراك", "الحالة"],
    row: (s) => [`<span class="av2">${esc((s.name || "؟")[0])}</span><b>${esc(s.name)}</b><br><small style="color:#8b9a94">${esc(s.code || "")}</small>`, esc(link(s.circleId, "qa_circles") || "—"), esc(lvName(s.level)), esc(s.guardian || ""), `<span dir="ltr">${esc(s.phone || s.guardianPhone || "")}</span>`, money(s.fee), stp(SST, s.status)],
  },
  teacher: {
    c: "qa_teachers", one: "شيخ", add: "شيخ جديد", keys: ["name", "phone", "spec"], empty: "لا يوجد شيوخ بعد",
    f: () => [{ k: "name", l: "الاسم", req: 1, w: 2 }, { k: "spec", l: "التخصص", t: "select", blank: false, opts: [["تحفيظ", "تحفيظ"], ["تجويد", "تجويد"], ["قراءات", "قراءات"], ["تفسير", "تفسير"]], def: "تحفيظ" }, { k: "ijaza", l: "الإجازة / السند", ph: "إجازة برواية حفص" }, { k: "phone", l: "الهاتف" }, { k: "salary", l: "المكافأة الشهرية", t: "number" }, { k: "joinDate", l: "تاريخ العمل", t: "date", def: today() }, { k: "status", l: "الحالة", t: "select", blank: false, opts: Object.entries(TST).map(([k, v]) => [k, v[0]]), def: "active" }, { k: "note", l: "ملاحظات", t: "textarea", w: 2 }],
    cols: ["الشيخ", "التخصص", "الإجازة", "الحلقات", "الطلاب", "الهاتف", "المكافأة", "الحالة"],
    row: (t) => [`<span class="av2">${esc((t.name || "؟")[0])}</span><b>${esc(t.name)}</b>`, esc(t.spec || ""), esc(t.ijaza || "—"), D("qa_circles").filter((c) => c.teacherId === t.id).length, D("qa_students").filter((s) => { const c = D("qa_circles").find((x) => x.id === s.circleId); return c && c.teacherId === t.id; }).length, `<span dir="ltr">${esc(t.phone || "")}</span>`, money(t.salary), stp(TST, t.status)],
  },
  circle: {
    c: "qa_circles", one: "حلقة", add: "حلقة جديدة", keys: ["name", "place", "time"], empty: "لا توجد حلقات بعد",
    f: () => [{ k: "name", l: "اسم الحلقة", req: 1, w: 2 }, { k: "teacherId", l: "الشيخ المسؤول", t: "select", req: 1, opts: optS("qa_teachers") }, { k: "level", l: "المستوى", t: "select", blank: false, opts: lvOpts, def: "l1" }, { k: "days", l: "الأيام", ph: "السبت والاثنين والأربعاء" }, { k: "time", l: "الوقت", ph: "4:00 - 6:00 م" }, { k: "place", l: "المكان", ph: "قاعة 1" }, { k: "capacity", l: "السعة", t: "number", def: 20 }, { k: "status", l: "الحالة", t: "select", blank: false, opts: Object.entries(CST).map(([k, v]) => [k, v[0]]), def: "open" }],
    cols: ["الحلقة", "الشيخ", "المستوى", "الأيام", "الوقت", "المكان", "الطلاب", "الحالة"],
    row: (c) => { const n = D("qa_students").filter((s) => s.circleId === c.id && s.status === "active").length, cap = num(c.capacity) || 20, pc = Math.min(100, Math.round(100 * n / cap)); return [`<b>${esc(c.name)}</b>`, esc(link(c.teacherId, "qa_teachers") || "—"), esc(lvName(c.level)), esc(c.days || ""), esc(c.time || ""), esc(c.place || ""), `<div class="prog"><i style="width:${pc}%"></i></div><small>${n} / ${cap}</small>`, stp(CST, c.status)]; },
  },
  mem: {
    c: "qa_mem", one: "تسجيل حفظ", add: "تسجيل حفظ / مراجعة", keys: ["student", "surah"], empty: "لا توجد تسجيلات حفظ",
    sort: (a, b) => String(b.date).localeCompare(String(a.date)) || num(b.ts) - num(a.ts),
    f: () => [{ k: "studentId", l: "الطالب", t: "select", req: 1, w: 2, opts: optS("qa_students") }, { k: "date", l: "التاريخ", t: "date", def: today() }, { k: "type", l: "النوع", t: "select", blank: false, opts: Object.entries(MTY).map(([k, v]) => [k, v[0]]), def: "hifz" }, { k: "surah", l: "السورة", req: 1 }, { k: "from", l: "من آية" }, { k: "to", l: "إلى آية" }, { k: "amount", l: "المقدار (أوجه)", t: "number", req: 1, def: 0.5 }, { k: "grade", l: "التقييم", t: "select", blank: false, opts: Object.entries(GRD).map(([k, v]) => [k, v[0]]), def: "excellent" }, { k: "teacherId", l: "الشيخ", t: "select", opts: optS("qa_teachers") }, { k: "note", l: "ملاحظات", t: "textarea", w: 2 }],
    cols: ["الطالب", "التاريخ", "النوع", "السورة", "من - إلى", "المقدار", "التقييم", "الشيخ"],
    row: (m) => [`<b>${esc(m.student || link(m.studentId, "qa_students"))}</b>`, esc(dAr(m.date)), stp(MTY, m.type), esc(m.surah || ""), esc([m.from, m.to].filter(Boolean).join(" - ") || "—"), fmt(m.amount, 2) + " وجه", stp(GRD, m.grade), esc(m.teacher || link(m.teacherId, "qa_teachers") || "—")],
  },
  exam: {
    c: "qa_exams", one: "اختبار", add: "اختبار جديد", keys: ["student", "examiner"], empty: "لا توجد اختبارات",
    sort: (a, b) => String(b.date).localeCompare(String(a.date)),
    f: () => [{ k: "studentId", l: "الطالب", t: "select", req: 1, w: 2, opts: optS("qa_students") }, { k: "date", l: "التاريخ", t: "date", def: today() }, { k: "type", l: "نوع الاختبار", t: "select", blank: false, opts: Object.entries(ETY).map(([k, v]) => [k, v[0]]), def: "hifz" }, { k: "juz", l: "الجزء / المقرر", ph: "الجزء 3" }, { k: "score", l: "الدرجة", t: "number" }, { k: "max", l: "من", t: "number", def: 100 }, { k: "examiner", l: "الممتحن" }, { k: "note", l: "ملاحظات", t: "textarea", w: 2 }],
    cols: ["الطالب", "التاريخ", "النوع", "المقرر", "الدرجة", "النسبة", "التقدير", "الممتحن"],
    row: (e) => { const pc = num(e.max) ? Math.round(100 * num(e.score) / num(e.max)) : 0, g = pc >= 90 ? "excellent" : pc >= 80 ? "vgood" : pc >= 65 ? "good" : "again"; return [`<b>${esc(e.student || link(e.studentId, "qa_students"))}</b>`, esc(dAr(e.date)), stp(ETY, e.type), esc(e.juz || "—"), `${fmt(e.score, 0)} / ${fmt(e.max, 0)}`, num(e.score) ? `<b>${pc}%</b>` : "—", num(e.score) ? stp(GRD, g) : pill("s-x", "لم تُسجل"), esc(e.examiner || "—")]; },
  },
};
async function editItem(key, id) {
  const c = ENT[key], curr = id ? D(c.c).find((x) => x.id === id) : null;
  const v = await ask((id ? "تعديل " : "إضافة ") + c.one, c.f(), curr || {}); if (!v) return;
  if (v.studentId !== undefined) v.student = link(v.studentId, "qa_students");
  if (v.circleId !== undefined) v.circle = link(v.circleId, "qa_circles");
  if (v.teacherId !== undefined) v.teacher = link(v.teacherId, "qa_teachers");
  try {
    if (id) await upd(c.c, id, v, v.name || v.student || "");
    else await add(c.c, v, v.name || v.student || "");
    if (!id) {
      const kd = {
        student: ["student", `تم تسجيل طالب جديد: ${v.name}`],
        teacher: ["teacher", `تم إضافة الشيخ ${v.name}`],
        circle: ["circle", `تم إنشاء حلقة ${v.name}`],
        mem: ["hifz", `تسجيل ${(MTY[v.type] || [""])[0]} للطالب ${v.student} (${fmt(v.amount, 2)} وجه)`],
        exam: ["exam", `اختبار ${(ETY[v.type] || [""])[0]} للطالب ${v.student}`],
      }[key];
      if (kd) logOp(kd[1], kd[0]);
    }
    toast("تم الحفظ", "ok");
  } catch (e) { toast(errMsg(e), "err"); }
}
async function delItem(key, id) { if (!(await confirmBox("هل تريد الحذف نهائياً؟", "حذف"))) return; try { await del(ENT[key].c, id); toast("تم الحذف", "ok"); } catch (e) { toast(errMsg(e), "err"); } }
function wire(r) {
  $$("[data-add]", r).forEach((b) => (b.onclick = () => editItem(b.dataset.add)));
  $$("[data-edit]", r).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const p = b.dataset.edit.split(":"); editItem(p[0], p[1]); }));
  $$("[data-del]", r).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const p = b.dataset.del.split(":"); delItem(p[0], p[1]); }));
  $$("[data-t]", r).forEach((b) => (b.onclick = () => { const p = b.dataset.t.split(":"); S[p[0]] = p[1]; Object.keys(PG).forEach((x) => (PG[x] = 1)); render(); }));
}
function entTable(key, qk) {
  const c = ENT[key], q = Q[qk] || "";
  let rows = D(c.c).filter((x) => has(q, ...c.keys.map((k) => x[k])));
  if (c.sort) rows = rows.slice().sort(c.sort);
  const total = rows.length;
  return {
    bar: `<div class="sbox">${I("search")}<input class="input" data-q="${qk}" placeholder="بحث ..." value="${esc(q)}"></div><button class="btn btn-p" data-add="${key}">${I("plus")} ${c.add}</button>`,
    html: `<div class="card tw"><table><thead><tr>${c.cols.map((h) => `<th>${h}</th>`).join("")}<th></th></tr></thead><tbody>${slice(qk, rows).map((x) => `<tr>${c.row(x).map((v) => `<td>${v}</td>`).join("")}<td>${acts(key, x.id)}</td></tr>`).join("")}</tbody></table>${total ? "" : `<div class="empty">${c.empty}</div>`}</div>` + pager(qk, total),
  };
}
function tabbed(title, ico, stk, defs, stats) {
  const t = S[stk] || defs[0][0], d = defs.find((x) => x[0] === t) || defs[0], e = entTable(d[2], title + t);
  return head(title, ico, e.bar) + (stats ? mini(stats()) : "") + (defs.length > 1 ? tabsH(stk, defs.map((x) => [x[0], x[1]]), d[0]) : "") + e.html;
}

/* ================= الرسوم ================= */
function barsSvg(items, unit) {
  const W = 380, H = 200, L = 40, B = 24, max0 = Math.max(1, ...items.map((m) => m.v)), step = max0 > 1000 ? 200 : max0 > 400 ? 100 : max0 > 100 ? 25 : 5, max = Math.ceil(max0 / step) * step, n = items.length, bw = 30, gap = (W - L - n * bw) / (n + 1), ph = H - B - 10;
  let g = ""; for (let v = 0; v <= max; v += step) { const y = 10 + ph - ph * v / max; g += `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="#e6ece7" stroke-width="1"/><text x="${L - 6}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="#6d7c76">${v}</text>`; }
  const bars = items.map((m, i) => { const h = Math.max(3, ph * m.v / max), x = L + gap * (i + 1) + bw * i; return `<rect x="${x}" y="${10 + ph - h}" width="${bw}" height="${h}" rx="5" fill="url(#qg)"/><text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#3d534b" font-weight="700" font-family="Cairo">${m.label}</text><text x="${x + bw / 2}" y="${10 + ph - h - 5}" text-anchor="middle" font-size="9.5" fill="#0d6b52" font-weight="700">${m.v ? fmt(m.v, 0) : ""}</text>`; }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block"><defs><linearGradient id="qg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12a077"/><stop offset="1" stop-color="#0a5b45"/></linearGradient></defs>${g}${bars}</svg>`;
}
function donutSvg(parts, top, bot) {
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1, r = 55, c = 2 * Math.PI * r; let o = 0;
  const segs = parts.map((p) => { const len = c * p.v / tot; const s = `<circle r="${r}" cx="78" cy="78" fill="none" stroke="${p.c}" stroke-width="21" stroke-dasharray="${Math.max(0, len - 1.5)} ${c - len + 1.5}" stroke-dashoffset="${-o}" transform="rotate(-90 78 78)"/>`; o += len; return s; }).join("");
  return `<svg viewBox="0 0 156 156" style="width:156px;flex:none"><circle r="${r}" cx="78" cy="78" fill="none" stroke="#eef2ee" stroke-width="21"/>${segs}<text x="78" y="80" text-anchor="middle" font-size="22" font-weight="800" fill="#0c3a2d" font-family="Cairo">${top}</text><text x="78" y="99" text-anchor="middle" font-size="11" font-weight="700" fill="#6d7c76" font-family="Cairo">${bot}</text></svg>`;
}
function ringSvg(pc, label) {
  const r = 48, c = 2 * Math.PI * r, len = c * Math.min(100, pc) / 100;
  return `<svg viewBox="0 0 120 120" style="width:132px;flex:none"><circle r="${r}" cx="60" cy="60" fill="none" stroke="#e9efe9" stroke-width="11"/><circle r="${r}" cx="60" cy="60" fill="none" stroke="url(#qr)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${len} ${c - len}" transform="rotate(-90 60 60)"/><defs><linearGradient id="qr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12a077"/><stop offset="1" stop-color="#c9a227"/></linearGradient></defs><text x="60" y="61" text-anchor="middle" font-size="24" font-weight="800" fill="#0d6b52" font-family="Cairo">${pc}%</text><text x="60" y="79" text-anchor="middle" font-size="11" font-weight="700" fill="#6d7c76" font-family="Cairo">${label}</text></svg>`;
}
const LVCOL = { p: "#a7c4b5", l1: "#12a077", l2: "#0d6b52", l3: "#2f63b8", l4: "#6b3fc4", l5: "#c9a227", l6: "#b93636" };

/* ================= لوحة التحكم ================= */
const OPI = { hifz: ["book", "#e4f3ec", "#0d6b52"], student: ["users", "#e7eefb", "#2f63b8"], circle: ["mosque", "#fbf1d8", "#a9852a"], exam: ["check", "#f2e9f9", "#6b3fc4"], fee: ["coin", "#e4f3ec", "#0d6b52"], teacher: ["user", "#e7eefb", "#2f63b8"], att: ["cal", "#fdf2dd", "#a1752a"] };
function dashR() {
  const st = D("qa_students"), tc = D("qa_teachers"), ci = D("qa_circles"), mm = D("qa_mem"), fe = D("qa_fees"), ex = D("qa_exams"), at = D("qa_att");
  const mk = monKey();
  const actSt = st.filter((s) => s.status === "active");
  const openCi = ci.filter((c) => c.status === "open");
  const mAtt = at.filter((a) => String(a.date).startsWith(mk));
  const attRate = mAtt.length ? Math.round(100 * mAtt.filter((a) => a.status === "present" || a.status === "late").length / mAtt.length) : 0;
  const mFees = fe.filter((f) => f.month === mk);
  const collected = sum(mFees, (f) => num(f.paid)), dueAmt = sum(mFees, (f) => num(f.amount) - num(f.paid));
  const plan = num(S.settings.plan) || 400;
  const mHifz = sum(mm.filter((m) => m.type === "hifz" && String(m.date).startsWith(mk)), (m) => m.amount);
  const pct = Math.min(100, Math.round(100 * mHifz / plan));
  const kp = [["k1", "الطلاب المنتظمون", actSt.length, "users", "طالب"], ["k2", "الحلقات المفتوحة", openCi.length, "mosque", "حلقة"], ["k3", "نسبة الحضور هذا الشهر", attRate + "%", "cal", "من " + mAtt.length + " تسجيل"], ["k4", "تحصيل " + monLabel(mk), money(collected), "coin", "متأخر " + money(dueAmt)]];
  const mon = lastMonths(6).map((k) => ({ label: (AR_MON[+k.split("-")[1] - 1] || "").slice(0, 4), v: sum(mm.filter((m) => m.type === "hifz" && String(m.date).startsWith(k)), (m) => m.amount) }));
  const byLv = LV.map(([k, n]) => ({ k, n, v: actSt.filter((s) => s.level === k).length, c: LVCOL[k] }));
  const recent = mm.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || num(b.ts) - num(a.ts)).slice(0, 6);
  const ops = D("qa_ops").slice().sort((a, b) => b.at - a.at).slice(0, 5);
  const al = [];
  if (dueAmt > 0) al.push(["اشتراكات متأخرة", `${mFees.filter((f) => f.status !== "paid").length} طالب — ${money(dueAmt)}`, "#fees", "coin"]);
  const weak = actSt.map((s) => ({ s, a: at.filter((x) => x.studentId === s.id) })).filter((x) => x.a.length >= 4 && x.a.filter((y) => y.status === "absent").length / x.a.length >= 0.3).slice(0, 2);
  weak.forEach((x) => al.push(["غياب متكرر", `${x.s.name} — ${x.a.filter((y) => y.status === "absent").length} غياب`, "#att", "cal"]));
  const noT = openCi.filter((c) => !tc.find((t) => t.id === c.teacherId));
  noT.slice(0, 2).forEach((c) => al.push(["حلقة بدون شيخ", c.name, "#circles", "mosque"]));
  const pendEx = ex.filter((e) => !num(e.score));
  if (pendEx.length) al.push(["اختبارات بدون نتيجة", `${pendEx.length} اختبار`, "#exams", "check"]);
  const top = actSt.map((s) => ({ s, v: sum(mm.filter((m) => m.studentId === s.id && m.type === "hifz"), (m) => m.amount) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 4);
  return `<div class="hero"><div class="ht"><h2>أكاديمية <span>الفرقان</span> لتحفيظ القرآن الكريم</h2><p>${esc(S.settings.address || "نظام إدارة متكامل")} · ${dateAr()}</p></div><div class="hact"><a class="btn gold" href="#/mem">${I("plus")} تسجيل حفظ</a><a class="btn" href="#/att">${ic("cal")} حضور اليوم</a></div></div>
  <div class="kg">${kp.map(([c, l, v, i, s]) => `<div class="kc ${c}"><div class="kt"><div class="ki">${ic(i)}</div><div class="kv"><b>${v}</b><span>${l}</span></div></div><div class="tr">${esc(s)}</div></div>`).join("")}</div>
  <div class="r3">
    <section class="pn"><h3>${ic("book")} خطة الحفظ — ${monLabel(mk)}</h3><div class="ps"><div class="ring">${ringSvg(pct, "من الخطة")}</div><div class="pl"><div><span>المستهدف شهرياً</span><b>${fmt(plan, 0)} وجه</b></div><div><span>المحفوظ حتى الآن</span><b>${fmt(mHifz, 2)} وجه</b></div><div><span>المتبقي</span><b>${fmt(Math.max(0, plan - mHifz), 2)} وجه</b></div></div></div><div class="okb">${pct >= 70 ? "على المسار الصحيح ✓" : "يحتاج متابعة !"}</div></section>
    <section class="pn"><h3>${ic("chart")} توزيع الطلاب على المستويات</h3><div class="dn2">${donutSvg(byLv.map((x) => ({ v: x.v, c: x.c })), actSt.length, "طالب")}<div class="lg2">${byLv.filter((x) => x.v).map((x) => `<div><i style="background:${x.c}"></i>${x.n}<b>${x.v}</b></div>`).join("") || '<div class="empty" style="padding:6px">لا يوجد طلاب</div>'}</div></div></section>
    <section class="pn"><h3>${ic("chart")} الحفظ آخر 6 أشهر (أوجه)</h3><div class="bw">${barsSvg(mon)}</div></section>
  </div>
  <div class="r4">
    <section class="pn"><h3>${ic("book")} أحدث تسجيلات الحفظ<a class="all" href="#/mem">عرض الكل ‹</a></h3><div class="tw2"><table><thead><tr><th>الطالب</th><th>النوع</th><th>السورة</th><th>المقدار</th><th>التاريخ</th></tr></thead><tbody>${recent.map((m) => `<tr><td><b>${esc(m.student || link(m.studentId, "qa_students"))}</b></td><td>${stp(MTY, m.type)}</td><td>${esc(m.surah || "")}</td><td>${fmt(m.amount, 2)} وجه</td><td>${esc(dAr(m.date))}</td></tr>`).join("") || '<tr><td colspan="5" class="empty">لا توجد تسجيلات</td></tr>'}</tbody></table></div></section>
    <section class="pn"><h3>${ic("bell")} تنبيهات تحتاج متابعة<a class="all" href="#/reports">التقارير ‹</a></h3><div class="act">${al.length ? al.map(([t, s, h, i]) => `<a data-go="${h}"><span class="ai">${ic(i)}</span><b>${esc(t)}</b><small>${esc(s)}</small></a>`).join("") : '<div class="empty" style="padding:14px">كل شيء تمام ✓</div>'}</div></section>
    <section class="pn"><h3>${ic("fire")} النشاط الأخير<a class="all" href="#/reports">الكل ‹</a></h3><div class="act">${ops.map((o) => `<a data-go="#/reports"><span class="ai" style="background:${(OPI[o.kind] || OPI.hifz)[1]};color:${(OPI[o.kind] || OPI.hifz)[2]}">${ic((OPI[o.kind] || OPI.hifz)[0])}</span><b>${esc(o.text)}</b><small>${esc(ago(o.at))}</small></a>`).join("") || '<div class="empty" style="padding:14px">لا يوجد نشاط</div>'}</div></section>
  </div>
  <div class="r4" style="margin-top:16px">
    <section class="pn"><h3>${ic("star")} أكثر الطلاب حفظاً<a class="all" href="#/students">الطلاب ‹</a></h3><div class="tw2"><table><thead><tr><th>الطالب</th><th>الحلقة</th><th>المحفوظ</th></tr></thead><tbody>${top.map((x) => `<tr><td><span class="av2">${esc((x.s.name || "؟")[0])}</span><b>${esc(x.s.name)}</b></td><td>${esc(link(x.s.circleId, "qa_circles") || "—")}</td><td><b>${fmt(x.v, 2)}</b> وجه</td></tr>`).join("") || '<tr><td colspan="3" class="empty">لا توجد بيانات</td></tr>'}</tbody></table></div></section>
    <section class="pn"><h3>${ic("mosque")} حلقات الأكاديمية<a class="all" href="#/circles">الكل ‹</a></h3><div class="tw2"><table><thead><tr><th>الحلقة</th><th>الشيخ</th><th>الطلاب</th><th>الوقت</th></tr></thead><tbody>${openCi.slice(0, 5).map((c) => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(link(c.teacherId, "qa_teachers") || "—")}</td><td>${D("qa_students").filter((s) => s.circleId === c.id && s.status === "active").length}</td><td>${esc(c.time || "")}</td></tr>`).join("") || '<tr><td colspan="4" class="empty">لا توجد حلقات</td></tr>'}</tbody></table></div></section>
    <section class="pn"><h3>${ic("check")} أحدث الاختبارات<a class="all" href="#/exams">الكل ‹</a></h3><div class="tw2"><table><thead><tr><th>الطالب</th><th>النوع</th><th>الدرجة</th></tr></thead><tbody>${ex.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5).map((e) => `<tr><td><b>${esc(e.student || link(e.studentId, "qa_students"))}</b></td><td>${stp(ETY, e.type)}</td><td>${num(e.score) ? fmt(e.score, 0) + " / " + fmt(e.max, 0) : "—"}</td></tr>`).join("") || '<tr><td colspan="3" class="empty">لا توجد اختبارات</td></tr>'}</tbody></table></div></section>
  </div>`;
}
/* ================= الطلاب ================= */
function studentProfile(id) {
  const s = D("qa_students").find((x) => x.id === id); if (!s) return;
  const mem = D("qa_mem").filter((m) => m.studentId === id).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const hifz = sum(mem.filter((m) => m.type === "hifz"), (m) => m.amount), rev = sum(mem.filter((m) => m.type === "rev"), (m) => m.amount);
  const at = D("qa_att").filter((a) => a.studentId === id);
  const rate = at.length ? Math.round(100 * at.filter((a) => a.status === "present" || a.status === "late").length / at.length) : 0;
  const fees = D("qa_fees").filter((f) => f.studentId === id).sort((a, b) => String(b.month).localeCompare(String(a.month)));
  const exs = D("qa_exams").filter((e) => e.studentId === id).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const m = modal("ملف الطالب", `<div class="prof"><div class="pav"><div class="cir">${esc((s.name || "؟")[0])}</div><b>${esc(s.name)}</b><small>${esc(s.code || "")}</small>${stp(SST, s.status)}<small>${esc(lvName(s.level))}</small></div>
  <div><div class="pg"><div class="bx"><small>الحلقة</small><b>${esc(link(s.circleId, "qa_circles") || "—")}</b></div><div class="bx"><small>الشيخ</small><b>${esc(link((D("qa_circles").find((c) => c.id === s.circleId) || {}).teacherId, "qa_teachers") || "—")}</b></div><div class="bx"><small>السن</small><b>${s.age ? esc(s.age) + " سنة" : "—"}</b></div><div class="bx"><small>ولي الأمر</small><b>${esc(s.guardian || "—")}</b></div><div class="bx"><small>هاتف ولي الأمر</small><b dir="ltr">${esc(s.guardianPhone || "—")}</b></div><div class="bx"><small>تاريخ الالتحاق</small><b>${esc(dAr(s.joinDate))}</b></div><div class="bx"><small>الاشتراك الشهري</small><b>${money(s.fee)}</b></div><div class="bx"><small>نسبة الحضور</small><b>${rate}%</b></div><div class="bx"><small>إجمالي المحفوظ</small><b>${fmt(hifz, 2)} وجه</b></div></div>
  <h4>${ic("book")} آخر تسجيلات الحفظ والمراجعة</h4>${mem.length ? `<div class="tw2"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>السورة</th><th>المقدار</th><th>التقييم</th></tr></thead><tbody>${mem.slice(0, 6).map((x) => `<tr><td>${esc(dAr(x.date))}</td><td>${stp(MTY, x.type)}</td><td>${esc(x.surah || "")}</td><td>${fmt(x.amount, 2)}</td><td>${stp(GRD, x.grade)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty" style="padding:10px">لا توجد تسجيلات بعد</div>'}
  <h4>${ic("coin")} الاشتراكات</h4>${fees.length ? `<div class="tw2"><table><thead><tr><th>الشهر</th><th>المطلوب</th><th>المسدد</th><th>الحالة</th></tr></thead><tbody>${fees.slice(0, 4).map((f) => `<tr><td>${esc(monLabel(f.month))}</td><td>${money(f.amount)}</td><td>${money(f.paid)}</td><td>${stp(FST, f.status)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty" style="padding:10px">لا توجد اشتراكات</div>'}
  <h4>${ic("check")} الاختبارات</h4>${exs.length ? `<div class="tw2"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>الدرجة</th></tr></thead><tbody>${exs.slice(0, 4).map((x) => `<tr><td>${esc(dAr(x.date))}</td><td>${stp(ETY, x.type)}</td><td>${fmt(x.score, 0)} / ${fmt(x.max, 0)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty" style="padding:10px">لا توجد اختبارات</div>'}
  <div class="mf" style="margin-top:14px"><button class="btn btn-p" id="ped">${I("edit")} تعديل بيانات الطالب</button><button class="btn btn-line" id="pmem">${I("plus")} تسجيل حفظ</button><button class="btn btn-line" id="pfee">${I("coin")} تسديد اشتراك</button></div></div></div>`, { wide: true });
  $("#ped", m.root).onclick = () => { m.close(); editItem("student", id); };
  $("#pmem", m.root).onclick = () => { m.close(); location.hash = "#/mem"; };
  $("#pfee", m.root).onclick = () => { m.close(); location.hash = "#/fees"; };
}
function studentsR() {
  const q = Q.students || "", cq = S.stuC || "", sq = S.stuS || "";
  let rows = D("qa_students").filter((s) => has(q, s.name, s.code, s.guardian, s.phone, s.guardianPhone) && (!cq || s.circleId === cq) && (!sq || s.status === sq));
  rows = rows.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), "ar"));
  const tot = rows.length, act = D("qa_students").filter((s) => s.status === "active").length;
  const bar = `<div class="sbox">${I("search")}<input class="input" data-q="students" placeholder="ابحث باسم الطالب أو ولي الأمر ..." value="${esc(q)}"></div><select class="input" id="fc" style="width:auto"><option value="">كل الحلقات</option>${D("qa_circles").map((c) => `<option value="${c.id}" ${c.id === cq ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select><select class="input" id="fs2" style="width:auto"><option value="">كل الحالات</option>${Object.entries(SST).map(([k, v]) => `<option value="${k}" ${k === sq ? "selected" : ""}>${v[0]}</option>`).join("")}</select><button class="btn btn-p" data-add="student">${I("plus")} طالب جديد</button><button class="btn btn-line" id="exs">${I("dl")} تصدير</button>`;
  return head("الطلاب", "users", bar) + mini([["إجمالي الطلاب", D("qa_students").length], ["المنتظمون", act], ["الموقوفون", D("qa_students").filter((s) => s.status === "paused").length], ["المتخرجون", D("qa_students").filter((s) => s.status === "graduated").length]]) +
    `<div class="card tw"><table><thead><tr><th>الطالب</th><th>الحلقة</th><th>المستوى</th><th>ولي الأمر</th><th>الهاتف</th><th>الاشتراك</th><th>الحالة</th><th></th></tr></thead><tbody>${slice("students", rows).map((s) => `<tr data-prof="${s.id}" style="cursor:pointer">${ENT.student.row(s).map((v) => `<td>${v}</td>`).join("")}<td>${acts("student", s.id)}</td></tr>`).join("")}</tbody></table>${tot ? "" : '<div class="empty">لا يوجد طلاب مطابقون</div>'}</div>` + pager("students", tot);
}
function studentsB(p) {
  const fc = $("#fc", p); if (fc) fc.onchange = () => { S.stuC = fc.value; PG.students = 1; render(); };
  const fs2 = $("#fs2", p); if (fs2) fs2.onchange = () => { S.stuS = fs2.value; PG.students = 1; render(); };
  const ex = $("#exs", p); if (ex) ex.onclick = () => csv("students.csv", ["الاسم", "الكود", "الحلقة", "المستوى", "ولي الأمر", "الهاتف", "الاشتراك", "الحالة"], D("qa_students").map((s) => [s.name, s.code, link(s.circleId, "qa_circles"), lvName(s.level), s.guardian, s.phone || s.guardianPhone, s.fee, (SST[s.status] || [""])[0]]));
  $$("[data-prof]", p).forEach((tr) => (tr.onclick = (e) => { if (e.target.closest("button")) return; studentProfile(tr.dataset.prof); }));
}

/* ================= الشيوخ ================= */
const teachersR = () => tabbed("الشيوخ والمعلمون", "user", "noT", [["t", "الشيوخ", "teacher"]], () => { const t = D("qa_teachers"); return [["عدد الشيوخ", t.length], ["على رأس العمل", t.filter((x) => x.status === "active").length], ["إجمالي المكافآت", money(sum(t, (x) => x.salary))], ["الحلقات", D("qa_circles").length]]; });

/* ================= الحلقات ================= */
function circlesR() {
  const e = entTable("circle", "الحلقاتc");
  return head("الحلقات", "mosque", e.bar) + mini([["عدد الحلقات", D("qa_circles").length], ["المفتوحة", D("qa_circles").filter((c) => c.status === "open").length], ["إجمالي المقاعد", fmt(sum(D("qa_circles"), (c) => c.capacity), 0)], ["الطلاب المسجلون", D("qa_students").filter((s) => s.circleId && s.status === "active").length]]) + `<div class="card tw"><table><thead><tr>${ENT.circle.cols.map((h) => `<th>${h}</th>`).join("")}<th></th></tr></thead><tbody>${D("qa_circles").map((c) => `<tr data-cid="${c.id}" style="cursor:pointer">${ENT.circle.row(c).map((v) => `<td>${v}</td>`).join("")}<td>${acts("circle", c.id)}</td></tr>`).join("")}</tbody></table>${D("qa_circles").length ? "" : '<div class="empty">لا توجد حلقات — أضف حلقة جديدة</div>'}</div>`;
}
function circleDetail(id) {
  const c = D("qa_circles").find((x) => x.id === id); if (!c) return;
  const st = D("qa_students").filter((s) => s.circleId === id);
  const m = modal("تفاصيل الحلقة", `<div class="pg" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px"><div class="bx"><small>الشيخ</small><b>${esc(link(c.teacherId, "qa_teachers") || "—")}</b></div><div class="bx"><small>المستوى</small><b>${esc(lvName(c.level))}</b></div><div class="bx"><small>الأيام</small><b>${esc(c.days || "—")}</b></div><div class="bx"><small>الوقت</small><b>${esc(c.time || "—")}</b></div><div class="bx"><small>المكان</small><b>${esc(c.place || "—")}</b></div><div class="bx"><small>الطلاب</small><b>${st.filter((s) => s.status === "active").length} / ${c.capacity || 20}</b></div></div>
  <div class="tw2"><table><thead><tr><th>الطالب</th><th>المستوى</th><th>المحفوظ</th><th>الحالة</th></tr></thead><tbody>${st.map((s) => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(lvName(s.level))}</td><td>${fmt(sum(D("qa_mem").filter((m2) => m2.studentId === s.id && m2.type === "hifz"), (m2) => m2.amount), 2)} وجه</td><td>${stp(SST, s.status)}</td></tr>`).join("") || '<tr><td colspan="4" class="empty">لا يوجد طلاب في هذه الحلقة</td></tr>'}</tbody></table></div>
  <div class="mf" style="margin-top:12px"><button class="btn btn-p" id="catt">${ic("cal")} حضور هذه الحلقة</button><button class="btn btn-line" id="ced">${I("edit")} تعديل الحلقة</button></div>`, { wide: true });
  $("#catt", m.root).onclick = () => { m.close(); S.attCircle = id; location.hash = "#/att"; render(); };
  $("#ced", m.root).onclick = () => { m.close(); editItem("circle", id); };
}
function circlesB(p) { $$("[data-cid]", p).forEach((tr) => (tr.onclick = (e) => { if (e.target.closest("button")) return; circleDetail(tr.dataset.cid); })); }

/* ================= الحفظ والمراجعة ================= */
function memR() {
  const t = S.memT || "recs";
  const e = entTable("mem", "memrecs");
  const prog = D("qa_students").filter((s) => s.status === "active").map((s) => { const ms = D("qa_mem").filter((m) => m.studentId === s.id), h = sum(ms.filter((m) => m.type === "hifz"), (m) => m.amount), r = sum(ms.filter((m) => m.type === "rev"), (m) => m.amount), last = ms.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]; return { s, h, r, last }; }).sort((a, b) => b.h - a.h);
  const target = num(S.settings.target) || 20;
  return head("الحفظ والمراجعة", "book", e.bar) + mini([["إجمالي المحفوظ", fmt(sum(D("qa_mem").filter((m) => m.type === "hifz"), (m) => m.amount), 2) + " وجه"], ["إجمالي المراجعة", fmt(sum(D("qa_mem").filter((m) => m.type === "rev"), (m) => m.amount), 2) + " وجه"], ["تسجيلات هذا الشهر", D("qa_mem").filter((m) => String(m.date).startsWith(monKey())).length], ["الطلاب المنتظمون", D("qa_students").filter((s) => s.status === "active").length]]) +
    tabsH("memT", [["recs", "سجل الحفظ والمراجعة"], ["prog", "تقدم الطلاب"]], t) +
    (t === "prog" ? `<div class="card tw"><table><thead><tr><th>الطالب</th><th>الحلقة</th><th>المحفوظ</th><th>المراجعة</th><th>التقدم نحو الهدف (${fmt(target, 0)} وجه)</th><th>آخر تسجيل</th></tr></thead><tbody>${prog.map((x) => { const pc = Math.min(100, Math.round(100 * x.h / target)); return `<tr><td><b>${esc(x.s.name)}</b></td><td>${esc(link(x.s.circleId, "qa_circles") || "—")}</td><td><b>${fmt(x.h, 2)}</b></td><td>${fmt(x.r, 2)}</td><td><div class="prog"><i style="width:${pc}%"></i></div><small>${pc}%</small></td><td>${x.last ? esc(dAr(x.last.date)) + " — " + esc(x.last.surah || "") : "—"}</td></tr>`; }).join("") || '<tr><td colspan="6" class="empty">لا يوجد طلاب</td></tr>'}</tbody></table></div>` : e.html);
}

/* ================= الحضور ================= */
function attR() {
  const d = S.attDate || today(), cid = S.attCircle || (D("qa_circles")[0] || {}).id || "";
  const st = D("qa_students").filter((s) => s.circleId === cid && s.status === "active");
  const recs = D("qa_att").filter((a) => a.date === d && a.circleId === cid);
  const val = (sid) => (recs.find((r) => r.studentId === sid) || {}).status || "";
  const cnt = (k) => st.filter((s) => val(s.id) === k).length;
  const bar = `<input class="input" type="date" id="ad" value="${d}" style="width:auto"><select class="input" id="ac" style="width:auto">${D("qa_circles").map((c) => `<option value="${c.id}" ${c.id === cid ? "selected" : ""}>${esc(c.name)} — ${esc(link(c.teacherId, "qa_teachers"))}</option>`).join("")}</select><button class="btn btn-line" id="allp">${I("check")} الكل حاضر</button>`;
  const rows = st.map((s) => { const v = val(s.id); return `<div class="rw"><span class="av2">${esc((s.name || "؟")[0])}</span><span class="nm">${esc(s.name)}<small>${esc(lvName(s.level))} · ${esc(s.code || "")}</small></span><span class="seg">${Object.entries(AST).map(([k, x]) => `<button data-s="${k}" data-st="${s.id}" class="${v === k ? "on" : ""}">${x[0]}</button>`).join("")}</span></div>`; }).join("");
  const hist = {};
  D("qa_att").filter((a) => a.circleId === cid).forEach((a) => { hist[a.date] = hist[a.date] || { p: 0, n: 0 }; hist[a.date].n++; if (a.status === "present" || a.status === "late") hist[a.date].p++; });
  const hk = Object.keys(hist).sort().reverse().slice(0, 8);
  return head("الحضور والغياب", "cal", bar) +
    `<div class="stat3"><div class="s"><small>حاضر</small><b style="color:#12794a">${cnt("present")}</b></div><div class="s"><small>غائب</small><b style="color:#b93636">${cnt("absent")}</b></div><div class="s"><small>متأخر / بعذر</small><b style="color:#a1752a">${cnt("late") + cnt("excused")}</b></div></div>
    <div class="card" style="margin-bottom:14px"><h3>${ic("users")} قائمة الحلقة — ${esc(dAr(d))}<span style="margin-inline-start:auto;font-size:12px;color:#6d7c76">${st.length} طالب · ${recs.length ? "تم تسجيل " + recs.length : "لم يُسجل بعد"}</span></h3>
    ${st.length ? `<div class="roster">${rows}</div>` : '<div class="empty">لا يوجد طلاب في هذه الحلقة — أضف طلاباً وحدد لهم الحلقة</div>'}</div>
    <div class="card tw"><h3>${ic("cal")} آخر أيام الحضور لهذه الحلقة</h3><table><thead><tr><th>التاريخ</th><th>عدد المسجلين</th><th>الحضور</th><th>النسبة</th></tr></thead><tbody>${hk.map((k) => { const h = hist[k], pc = h.n ? Math.round(100 * h.p / h.n) : 0; return `<tr><td>${esc(dAr(k))}</td><td>${h.n}</td><td>${h.p}</td><td><div class="prog"><i style="width:${pc}%"></i></div><small>${pc}%</small></td></tr>`; }).join("") || '<tr><td colspan="4" class="empty">لا توجد سجلات حضور</td></tr>'}</tbody></table></div>`;
}
function attB(p) {
  const ad = $("#ad", p); if (ad) ad.onchange = () => { S.attDate = ad.value; render(); };
  const ac = $("#ac", p); if (ac) ac.onchange = () => { S.attCircle = ac.value; render(); };
  const ap = $("#allp", p); if (ap) ap.onclick = async () => {
    const d = S.attDate || today(), cid = S.attCircle || (D("qa_circles")[0] || {}).id;
    const st = D("qa_students").filter((s) => s.circleId === cid && s.status === "active");
    if (!st.length) return toast("لا يوجد طلاب في الحلقة", "err");
    try {
      await Promise.all(st.map((s) => F.setDoc(ref("qa_att", d + "_" + s.id), { date: d, circleId: cid, studentId: s.id, student: s.name, status: "present", ts: nowT(), by: S.me.name || "" }, { merge: true })));
      toast("تم تسجيل الكل حاضر", "ok");
    } catch (e) { toast(errMsg(e), "err"); }
  };
  $$("[data-st]", p).forEach((b) => (b.onclick = async () => {
    const d = S.attDate || today(), cid = S.attCircle || (D("qa_circles")[0] || {}).id, sid = b.dataset.st, s = D("qa_students").find((x) => x.id === sid);
    try { await F.setDoc(ref("qa_att", d + "_" + sid), { date: d, circleId: cid, studentId: sid, student: s ? s.name : "", status: b.dataset.s, ts: nowT(), by: S.me.name || "" }, { merge: true }); }
    catch (e) { toast(errMsg(e), "err"); }
  }));
}

/* ================= الاشتراكات ================= */
function feesR() {
  const mk = S.feeMonth || monKey();
  const rows = D("qa_students").filter((s) => s.status !== "graduated").map((s) => { const f = D("qa_fees").find((x) => x.studentId === s.id && x.month === mk) || { amount: s.fee, paid: 0, status: "due", month: mk, studentId: s.id }; return { s, f }; });
  const tot = sum(rows, (x) => num(x.f.amount)), paid = sum(rows, (x) => num(x.f.paid));
  const bar = `<select class="input" id="fm" style="width:auto">${lastMonths(8).reverse().map((k) => `<option value="${k}" ${k === mk ? "selected" : ""}>${monLabel(k)}</option>`).join("")}</select><button class="btn btn-line" id="gen">${I("plus")} توليد اشتراكات الشهر</button><button class="btn btn-line" id="exf">${I("dl")} تصدير</button>`;
  return head("الاشتراكات والمدفوعات", "coin", bar) +
    `<div class="stat3"><div class="s"><small>المطلوب لشهر ${monLabel(mk)}</small><b>${money(tot)}</b></div><div class="s"><small>المحصل</small><b style="color:#12794a">${money(paid)}</b></div><div class="s"><small>المتأخر</small><b style="color:#b93636">${money(Math.max(0, tot - paid))}</b></div></div>
    <div class="card tw"><table><thead><tr><th>الطالب</th><th>الحلقة</th><th>الاشتراك</th><th>المسدد</th><th>المتبقي</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>${rows.map(({ s, f }) => { const rem = Math.max(0, num(f.amount) - num(f.paid)), stt = num(f.paid) >= num(f.amount) && num(f.amount) > 0 ? "paid" : num(f.paid) > 0 ? "partial" : "due"; return `<tr><td><b>${esc(s.name)}</b><br><small style="color:#8b9a94">${esc(s.code || "")}</small></td><td>${esc(link(s.circleId, "qa_circles") || "—")}</td><td>${money(f.amount)}</td><td>${money(f.paid)}</td><td>${money(rem)}</td><td>${stp(FST, stt)}</td><td>${stt === "paid" ? '<span style="color:#8b9a94">—</span>' : `<button class="btn btn-sm" data-pay="${s.id}">تسديد</button>`}</td></tr>`; }).join("") || '<tr><td colspan="7" class="empty">لا يوجد طلاب</td></tr>'}</tbody></table></div>`;
}
function feesB(p) {
  const fm = $("#fm", p); if (fm) fm.onchange = () => { S.feeMonth = fm.value; render(); };
  const exf = $("#exf", p); if (exf) exf.onclick = () => csv("fees-" + (S.feeMonth || monKey()) + ".csv", ["الطالب", "الشهر", "المطلوب", "المسدد", "الحالة"], D("qa_fees").map((f) => [f.student || link(f.studentId, "qa_students"), f.month, f.amount, f.paid, (FST[f.status] || [""])[0]]));
  const gen = $("#gen", p); if (gen) gen.onclick = async () => {
    const mk = S.feeMonth || monKey(), miss = D("qa_students").filter((s) => s.status !== "graduated" && !D("qa_fees").find((f) => f.studentId === s.id && f.month === mk));
    if (!miss.length) return toast("كل الاشتراكات موجودة بالفعل", "ok");
    try {
      await Promise.all(miss.map((s) => F.setDoc(ref("qa_fees", mk + "_" + s.id), { studentId: s.id, student: s.name, month: mk, amount: num(s.fee) || 0, paid: 0, status: "due", ts: nowT() })));
      toast(`تم توليد ${miss.length} اشتراك`, "ok");
    } catch (e) { toast(errMsg(e), "err"); }
  };
  $$("[data-pay]", p).forEach((b) => (b.onclick = async () => {
    const mk = S.feeMonth || monKey(), s = D("qa_students").find((x) => x.id === b.dataset.pay); if (!s) return;
    const f = D("qa_fees").find((x) => x.studentId === s.id && x.month === mk) || { amount: num(s.fee), paid: 0 };
    const v = await ask("تسديد اشتراك " + s.name, [{ k: "amount", l: "المبلغ المسدد", t: "number", req: 1, def: Math.max(0, num(f.amount) - num(f.paid)) }, { k: "method", l: "طريقة الدفع", t: "select", blank: false, opts: [["cash", "كاش"], ["vodafone", "فودافون كاش"], ["instapay", "إنستا باي"], ["bank", "تحويل بنكي"]], def: "cash" }, { k: "note", l: "ملاحظة" }], {});
    if (!v) return;
    const paid = num(f.paid) + num(v.amount), stt = paid >= num(f.amount) ? "paid" : paid > 0 ? "partial" : "due";
    try {
      await F.setDoc(ref("qa_fees", mk + "_" + s.id), { studentId: s.id, student: s.name, month: mk, amount: num(f.amount), paid, status: stt, method: v.method, date: today(), note: v.note || "", ts: nowT() }, { merge: true });
      logOp(`تحصيل ${money(v.amount)} من ${s.name} — ${monLabel(mk)}`, "fee");
      toast("تم تسجيل الدفعة", "ok");
    } catch (e) { toast(errMsg(e), "err"); }
  }));
}

/* ================= الاختبارات ================= */
const examsR = () => { const ex = D("qa_exams"), sc = ex.filter((e) => num(e.score) && num(e.max)); const avg = sc.length ? Math.round(sum(sc, (e) => 100 * num(e.score) / num(e.max)) / sc.length) : 0; return tabbed("الاختبارات والنتائج", "check", "noE", [["ex", "سجل الاختبارات", "exam"]], () => [["عدد الاختبارات", ex.length], ["متوسط النتائج", avg + "%"], ["ناجحون (٨٠٪+)", sc.filter((e) => 100 * num(e.score) / num(e.max) >= 80).length], ["بدون نتيجة", ex.filter((e) => !num(e.score)).length]]); };
/* ================= التقارير ================= */
function reportsR() {
  const st = D("qa_students"), mm = D("qa_mem"), fe = D("qa_fees"), at = D("qa_att");
  const mon = lastMonths(6).map((k) => ({ label: (AR_MON[+k.split("-")[1] - 1] || "").slice(0, 4), v: sum(fe.filter((f) => f.month === k), (f) => num(f.paid)) }));
  const circles = D("qa_circles").map((c) => {
    const ss = st.filter((s) => s.circleId === c.id && s.status === "active");
    const ids = new Set(ss.map((s) => s.id));
    const a = at.filter((x) => ids.has(x.studentId));
    const rate = a.length ? Math.round(100 * a.filter((x) => x.status === "present" || x.status === "late").length / a.length) : 0;
    const h = sum(mm.filter((m) => ids.has(m.studentId) && m.type === "hifz"), (m) => m.amount);
    return { c, n: ss.length, rate, h };
  });
  const top = st.map((s) => ({ s, v: sum(mm.filter((m) => m.studentId === s.id && m.type === "hifz"), (m) => m.amount) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 8);
  const totPaid = sum(fe, (f) => num(f.paid)), totDue = sum(fe, (f) => Math.max(0, num(f.amount) - num(f.paid)));
  const bar = `<button class="btn btn-line" id="rprint">${ic("print")} طباعة التقرير</button><button class="btn btn-line" id="rcsv1">${I("dl")} طلاب</button><button class="btn btn-line" id="rcsv2">${I("dl")} حفظ</button><button class="btn btn-line" id="rcsv3">${I("dl")} اشتراكات</button>`;
  return head("التقارير والتحليلات", "chart", bar) +
    mini([["إجمالي الطلاب", st.length], ["إجمالي الشيوخ", D("qa_teachers").length], ["إجمالي المحفوظ", fmt(sum(mm.filter((m) => m.type === "hifz"), (m) => m.amount), 2) + " وجه"], ["إجمالي المحصل", money(totPaid)], ["المتأخرات", money(totDue)], ["تسجيلات الحفظ", mm.length]]) +
    `<div class="r3" style="margin-top:14px">
      <section class="pn"><h3>${ic("coin")} التحصيل آخر 6 أشهر</h3><div class="bw">${barsSvg(mon)}</div></section>
      <section class="pn"><h3>${ic("mosque")} أداء الحلقات</h3><div class="tw2"><table><thead><tr><th>الحلقة</th><th>الشيخ</th><th>طلاب</th><th>الحضور</th><th>المحفوظ</th></tr></thead><tbody>${circles.map((x) => `<tr><td><b>${esc(x.c.name)}</b></td><td>${esc(link(x.c.teacherId, "qa_teachers") || "—")}</td><td>${x.n}</td><td><div class="prog"><i style="width:${x.rate}%"></i></div><small>${x.rate}%</small></td><td>${fmt(x.h, 2)}</td></tr>`).join("") || '<tr><td colspan="5" class="empty">لا توجد حلقات</td></tr>'}</tbody></table></div></section>
      <section class="pn"><h3>${ic("star")} أفضل الطلاب حفظاً</h3><div class="tw2"><table><thead><tr><th>الطالب</th><th>الحلقة</th><th>المحفوظ</th></tr></thead><tbody>${top.map((x) => `<tr><td><span class="av2">${esc((x.s.name || "؟")[0])}</span><b>${esc(x.s.name)}</b></td><td>${esc(link(x.s.circleId, "qa_circles") || "—")}</td><td><b>${fmt(x.v, 2)}</b> وجه</td></tr>`).join("") || '<tr><td colspan="3" class="empty">لا توجد بيانات</td></tr>'}</tbody></table></div></section></div>
    <div class="card tw" style="margin-top:14px"><h3>${ic("fire")} سجل النشاط</h3><table><thead><tr><th>النشاط</th><th>الوقت</th></tr></thead><tbody>${D("qa_ops").slice().sort((a, b) => b.at - a.at).slice(0, 12).map((o) => `<tr><td>${esc(o.text)}</td><td>${esc(ago(o.at))}</td></tr>`).join("") || '<tr><td colspan="2" class="empty">لا يوجد نشاط</td></tr>'}</tbody></table></div>`;
}
function reportsB(p) {
  $("#rcsv1", p).onclick = () => csv("students.csv", ["الاسم", "الكود", "الحلقة", "المستوى", "ولي الأمر", "الهاتف", "الاشتراك", "الحالة"], D("qa_students").map((s) => [s.name, s.code, link(s.circleId, "qa_circles"), lvName(s.level), s.guardian, s.phone || s.guardianPhone, s.fee, (SST[s.status] || [""])[0]]));
  $("#rcsv2", p).onclick = () => csv("memorization.csv", ["الطالب", "التاريخ", "النوع", "السورة", "من", "إلى", "المقدار", "التقييم", "الشيخ"], D("qa_mem").map((m) => [m.student || link(m.studentId, "qa_students"), m.date, (MTY[m.type] || [""])[0], m.surah, m.from, m.to, m.amount, (GRD[m.grade] || [""])[0], m.teacher || link(m.teacherId, "qa_teachers")]));
  $("#rcsv3", p).onclick = () => csv("fees.csv", ["الطالب", "الشهر", "المطلوب", "المسدد", "الحالة", "الطريقة"], D("qa_fees").map((f) => [f.student || link(f.studentId, "qa_students"), f.month, f.amount, f.paid, (FST[f.status] || [""])[0], f.method || ""]));
  $("#rprint", p).onclick = () => {
    const st = D("qa_students"), mm = D("qa_mem"), fe = D("qa_fees"), at = D("qa_att"), mk = monKey();
    const rows = D("qa_circles").map((c) => { const ss = st.filter((s) => s.circleId === c.id && s.status === "active"), ids = new Set(ss.map((s) => s.id)), a = at.filter((x) => ids.has(x.studentId)); return `<tr><td>${esc(c.name)}</td><td>${esc(link(c.teacherId, "qa_teachers"))}</td><td>${ss.length}</td><td>${a.length ? Math.round(100 * a.filter((x) => x.status === "present" || x.status === "late").length / a.length) + "%" : "—"}</td><td>${fmt(sum(mm.filter((m) => ids.has(m.studentId) && m.type === "hifz"), (m) => m.amount), 2)}</td></tr>`; }).join("");
    printHTML(`<div style="font-family:Cairo,sans-serif;direction:rtl"><div style="display:flex;align-items:center;gap:14px;border-bottom:3px double #0d6b52;padding-bottom:10px;margin-bottom:14px"><img src="img/logo.svg" style="width:62px"><div><h1 style="margin:0;font-size:22px;color:#0c3a2d">${esc(S.settings.company || "أكاديمية الفرقان")}</h1><div style="color:#6d7c76;font-size:12px">تقرير شامل — ${esc(dAr(today()))}</div></div></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px">${[["الطلاب", st.length], ["الشيوخ", D("qa_teachers").length], ["الحلقات", D("qa_circles").length], ["تحصيل " + monLabel(mk), money(sum(fe.filter((f) => f.month === mk), (f) => num(f.paid)))]].map(([l, v]) => `<div style="border:1px solid #dfe7e1;border-radius:10px;padding:8px 12px"><small style="color:#6d7c76">${l}</small><div style="font-size:19px;font-weight:800;color:#0c3a2d">${v}</div></div>`).join("")}</div>
    <h3 style="color:#0c3a2d">أداء الحلقات</h3><table style="width:100%;border-collapse:collapse;font-size:12.5px"><thead><tr style="background:#f2f6f2">${["الحلقة", "الشيخ", "الطلاب", "الحضور", "المحفوظ (أوجه)"].map((h) => `<th style="border:1px solid #dfe7e1;padding:7px;text-align:right">${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>
    <div style="margin-top:16px;font-size:11px;color:#6d7c76;border-top:1px solid #dfe7e1;padding-top:8px">تم إنشاء التقرير بواسطة نظام أكاديمية الفرقان — ${esc(clock())}</div></div>`);
  };
}

/* ================= الإعدادات ================= */
function settingsR() {
  const s = S.settings, admin = S.me.role === "admin";
  return head("الإعدادات", "gear") + `<div class="sgrid"><section class="card"><h3>${ic("mosque")} بيانات الأكاديمية</h3><form id="sf2" class="sform"><div class="field"><label>اسم الأكاديمية</label><input class="input" name="company" value="${esc(s.company || "أكاديمية الفرقان لتحفيظ القرآن")}"></div><div class="field"><label>الهاتف</label><input class="input" name="phone" value="${esc(s.phone || "")}"></div><div class="field"><label>العنوان</label><input class="input" name="address" value="${esc(s.address || "")}"></div><div class="field"><label>العملة</label><input class="input" name="currency" value="${esc(s.currency || "ج.م")}"></div><div class="field"><label>خطة الحفظ الشهرية (أوجه)</label><input class="input" name="plan" value="${esc(s.plan || 400)}"></div><div class="field"><label>هدف الطالب الشهري (أوجه)</label><input class="input" name="target" value="${esc(s.target || 20)}"></div>${admin ? '<button class="btn btn-p" type="submit">حفظ الإعدادات</button>' : "<small>التعديل للمدير فقط</small>"}</form></section>
  <section class="card"><h3>${ic("gear")} النسخ الاحتياطي والحساب</h3><p class="mut">تنزيل نسخة كاملة من بيانات النظام (JSON).</p><button class="btn btn-line" id="bk">${I("dl")} تنزيل نسخة احتياطية</button><h3 style="margin-top:18px">الحساب</h3><p class="mut">${esc(S.me.name || "")} · ${esc(S.user.email)}</p><button class="btn btn-line" id="lo2">${I("out")} تسجيل الخروج</button><h3 style="margin-top:18px">عن النظام</h3><p class="mut">نظام إدارة الأكاديمية القرآنية — الإصدار 1.0.0<br>يدعم: الطلاب، الشيوخ، الحلقات، الحفظ والمراجعة، الحضور، الاشتراكات، الاختبارات والتقارير.</p></section>
  ${admin ? `<section class="card wide"><div class="ch2"><h3>${ic("users")} المستخدمون والصلاحيات</h3><span class="sp"></span><button class="btn btn-p" id="nu">${I("plus")} مستخدم جديد</button></div><table><thead><tr><th>الاسم</th><th>البريد</th><th>الصلاحية</th></tr></thead><tbody>${D("users").map((u) => `<tr><td><b>${esc(u.name || "")}</b></td><td>${esc(u.email || "")}</td><td>${esc(ROLES[u.role] || u.role)}</td></tr>`).join("")}</tbody></table></section>` : ""}</div>`;
}
function settingsB() {
  $("#lo2").onclick = () => A.signOut(auth);
  $("#sf2").onsubmit = async (e) => {
    e.preventDefault(); if (S.me.role !== "admin") return;
    const f = e.target, v = { company: f.company.value, phone: f.phone.value, address: f.address.value, currency: f.currency.value || "ج.م", plan: num(f.plan.value) || 400, target: num(f.target.value) || 20 };
    try { await F.setDoc(ref("settings", "quran"), { ...S.settings, ...v }); Object.assign(S.settings, v); toast("تم حفظ الإعدادات", "ok"); } catch (x) { toast(errMsg(x), "err"); }
  };
  $("#bk").onclick = () => { const o = {}; for (const n of COLS) o[n] = D(n); download("quran-academy-backup-" + today() + ".json", JSON.stringify(o)); };
  const nu = $("#nu"); if (nu) nu.onclick = async () => {
    const v = await ask("مستخدم جديد", [{ k: "name", l: "الاسم", req: 1 }, { k: "email", l: "البريد", t: "email", req: 1 }, { k: "password", l: "كلمة المرور", req: 1, min: 6 }, { k: "role", l: "الصلاحية", t: "select", blank: false, opts: [["supervisor", "مشرف"], ["teacher", "شيخ / معلم"], ["accountant", "محاسب"]], def: "supervisor" }]);
    if (!v) return;
    try { const uid = await createStaffAccount(v.email, v.password); await F.setDoc(ref("users", uid), { name: v.name, email: v.email, role: v.role, active: true, createdAt: Date.now() }); toast("تم إنشاء المستخدم", "ok"); } catch (x) { toast(errMsg(x), "err"); }
  };
}

/* ================= الصفحات والتشغيل ================= */
const L = (r, b) => ({ r, b: (p) => { wire(p); if (b) b(p); } });
const PAGES = {
  dashboard: { r: dashR, b: (p) => { $$("[data-go]", p).forEach((a) => (a.onclick = () => (location.hash = a.dataset.go.replace(/^#/, "")))); } },
  students: { r: studentsR, b: (p) => { wire(p); studentsB(p); } },
  teachers: L(teachersR),
  circles: { r: circlesR, b: (p) => { wire(p); circlesB(p); } },
  mem: L(memR),
  att: { r: attR, b: attB },
  fees: { r: feesR, b: feesB },
  exams: L(examsR),
  reports: { r: reportsR, b: reportsB },
  settings: { r: settingsR, b: settingsB },
};

(async function boot() {
  try { if (localStorage.qadk) document.documentElement.classList.add("dk"); } catch (e) { /* */ }
  try { const s = await F.getDoc(ref("settings", "quran")); if (s.exists()) S.settings = s.data(); } catch (e) { console.warn(e); }
  A.onAuthStateChanged(auth, async (u) => {
    if (!u) { S.user = null; S.me = null; return showLogin(); }
    S.user = u;
    try { const s = await F.getDoc(ref("users", u.uid)); if (!s.exists() || !s.data().active) { await A.signOut(auth); return showLogin("لا يوجد حساب مفعّل لهذا البريد"); } S.me = { id: u.uid, ...s.data() }; }
    catch (e) { await A.signOut(auth); return showLogin(errMsg(e)); }
    startApp();
  });
})();
