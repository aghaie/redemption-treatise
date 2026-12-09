"use strict";
// قرآن به روایتِ قرآن: پوستهٔ ثابت؛ داده در data/*.json (ساخته با scripts/miniapp.py)
// مسیرها: #/  فهرست · #/about · #/progress  پیشرفتِ واژه‌نامه · #/12  سوره · #/12/45  آیه · #/12/w  واژه‌به‌واژه
(() => {
const V = window.APPV || "";
const app = document.getElementById("app");
const LAB = {ilm: ["علم", "قرآن صریح گفته"], qavi: ["ظن قوی", "دو گواهِ جدا"], zann: ["ظن", "یک گواه"], zaif: ["ظن ضعیف", "گواهِ سست"], unk: ["ناشناخته", "قرآن ساکت است"]};
const fa = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
const en = s => String(s).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const store = {get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
               set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }};
function h(tag, cls, ...kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const k of kids) if (k != null && k !== false) e.append(k);
  return e;
}
const link = (href, cls, ...kids) => { const a = h("a", cls, ...kids); a.href = href; return a; };
const ar = (t, cls = "q") => { const s = h("span", cls, t); s.lang = "ar"; return s; };
const cache = {};
const get = p => cache[p] || (cache[p] = fetch(`data/${p}.json?v=${V}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
const pad = n => String(n).padStart(3, "0");

// متنِ گزارش: فقط **پررنگ**، «نقلِ عربی» و ارجاعِ آیه (۱۲:۴۵) ساخته می‌شود؛ بقیه متنِ ساده است
const RX = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|\*\*(.+?)\*\*|«([^»]+)»|(?<![\d۰-۹])([\d۰-۹]{1,3}):([\d۰-۹]{1,3})(?:[–-]([\d۰-۹]{1,3}))?(?![\d۰-۹])/g;
function rich(t, bold = true) {
  const f = document.createDocumentFragment();
  let i = 0;
  for (const m of t.matchAll(RX)) {
    f.append(t.slice(i, m.index));
    if (m[1] != null) { const a = link(m[2], null, m[1]); a.target = "_blank"; a.rel = "noopener"; f.append(a); }
    else if (m[3] != null) f.append(bold ? h("b", null, rich(m[3], false)) : rich(m[3], false));
    else if (m[4] != null) f.append("«", ar(m[4], "qa"), "»");
    else {
      const s = +en(m[5]), a = +en(m[6]);
      f.append(s >= 1 && s <= 114 ? link(`#/${s}/${a}`, "ref", m[0]) : m[0]);
    }
    i = m.index + m[0].length;
  }
  f.append(t.slice(i));
  return f;
}

// تلگرام
const tg = window.Telegram && window.Telegram.WebApp;
const inTG = tg && tg.platform && tg.platform !== "unknown";
function theme() {
  if (!inTG) return;
  document.documentElement.dataset.theme = tg.colorScheme === "dark" ? "dark" : "light";
  try { const bg = getComputedStyle(document.body).backgroundColor; tg.setHeaderColor && tg.setHeaderColor(bg); tg.setBackgroundColor && tg.setBackgroundColor(bg); } catch (e) {}
}
if (inTG) {
  tg.ready(); tg.expand(); theme(); tg.onEvent("themeChanged", theme);
  tg.BackButton && tg.BackButton.onClick(() => { location.hash = "#/"; });
}

// ——— فهرست ———
let listScroll = 0;
const norm = s => s.replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[‌\s‌]/g, "").replace(/[أإآ]/g, "ا");
function viewIndex(IX) {
  document.title = "قرآن به روایتِ قرآن";
  const q = h("input", "search"); q.type = "search"; q.placeholder = "نام یا شمارهٔ سوره"; q.setAttribute("aria-label", "جست‌وجوی سوره");
  q.value = store.get("q") || "";
  const list = h("div", "list");
  function draw() {
    const n = norm(q.value.trim()), d = en(q.value.trim());
    const xs = IX.s.filter(x => (!n || norm(x.name).includes(n) || String(x.n) === d));
    list.replaceChildren(...xs.map(card));
    if (!xs.length) list.append(h("p", "empty", "سوره‌ای پیدا نشد."));
  }
  q.oninput = () => { store.set("q", q.value); draw(); };
  draw();
  app.replaceChildren(
    h("header", "hero",
      h("p", "eyebrow", "ترجمه‌ای که فقط از خودِ قرآن می‌آید"),
      h("h1", null, "قرآن به روایتِ قرآن"),
      h("p", "lead", "معنای هر واژه از کاربردهایش در خودِ قرآن گرفته شده و رنگش می‌گوید پشتوانه‌اش چقدر است."),
      h("p", "lead", link("#/about", "more", "این پروژه چیست؟ ←"), " · ", link("#/progress", "more", "پیشرفتِ واژه‌نامه ←"))),
    h("div", "tools", q),
    list,
    h("footer", null, "کانال: ", link("https://t.me/RedemptionTreatise", null, "@RedemptionTreatise")));
  requestAnimationFrame(() => window.scrollTo(0, listScroll));
}
function card(x) {
  const a = link(`#/${x.n}`, "card" + (x.st === "tr" ? " tr" : ""),
    h("span", "no", fa(x.n)),
    h("span", "nm", x.name),
    h("span", "ay", `${fa(x.a)} آیه`),
    h("span", "sub", x.st === "tr" ? (x.title || "ترجمهٔ روان") : (x.rev ? "واژه‌به‌واژه، بازبینی‌شده" : "واژه‌به‌واژه")));
  return a;
}

// ——— سوره ———
let cur = null; // {n, mode, el}
function legend(counts) {
  const lg = h("div", "legend");
  lg.append(h("span", null, h("i", null), "بی‌رنگ: علم یا ظن قوی"));
  lg.firstChild.firstChild.style.cssText = "border:1px solid var(--line);background:var(--paper)";
  for (const k of ["qavi", "zann", "zaif", "unk"]) if (counts[k]) {
    const i = h("i"); i.style.background = `var(--${k})`;
    lg.append(h("span", null, i, `${LAB[k][0]} · ${LAB[k][1]} · ${fa(counts[k])}`));
  }
  return lg;
}
function toggleSel(scope, sel, b, panel, fill) {
  const open = b.getAttribute("aria-expanded") === "true";
  scope.querySelectorAll(sel).forEach(x => x.setAttribute("aria-expanded", "false"));
  if (open) { panel.hidden = true; return; }
  b.setAttribute("aria-expanded", "true");
  panel.replaceChildren(); fill(panel); panel.hidden = false;
}
function wordChips(S, v, panel, row) {
  const ws = h("div", "ws");
  for (const [a, g, l, di] of v.w) {
    const b = h("button", "w L-" + (l || "none"), ar(a, "a"), h("span", "g", g || "·")); b.type = "button";
    b.setAttribute("aria-expanded", "false");
    b.onclick = () => toggleSel(row, ".w,.seg", b, panel, p => {
      const hd = h("h4", null, LAB[l] ? h("span", "tag " + l, LAB[l][0]) : null, ar(a), g ? h("span", "muted", g) : null);
      p.append(hd);
      if (di < 0) { p.append(h("div", "muted", "حرف یا ضمیر؛ معنایش دستوری است، نه داوریِ واژه‌نامه.")); return; }
      const body = h("div", "muted", "…"); p.append(body);
      get(pad(S.n) + "-ev").then(D => {
        const x = D[di]; body.className = ""; body.replaceChildren(rich(x.n));
        if (x.e.length) {
          const ul = h("ul");
          for (const [r, p1, w, p2] of x.e) {
            const [s, aa] = r.split(":");
            const q = ar(""); q.append(p1, " "); if (w) q.append(h("mark", null, w), " ", p2);
            ul.append(h("li", null, q, " ", link(`#/${s}/${aa}`, "ref", `(${fa(r)})`)));
          }
          p.append(h("div", "muted", "گواه‌ها:"), ul);
        }
      }).catch(() => { body.textContent = "گواه بار نشد؛ دوباره بزن."; delete cache[pad(S.n) + "-ev"]; });
    });
    ws.append(b);
  }
  return ws;
}
function verseRow(S, v, mode, counts) {
  const row = h("section", "v"); row.id = `v${v.n}`;
  const num = link(`#/${S.n}/${v.n}`, "n", fa(v.n)); num.lang = "fa"; num.setAttribute("aria-label", `آیهٔ ${fa(v.n)}`);
  const arl = h("p", "ar", v.ar, num); arl.lang = "ar";
  const panel = h("div", "detail"); panel.hidden = true;
  row.append(arl);
  let words = null;
  const showWords = () => { if (!words) { words = wordChips(S, v, panel, row); row.insertBefore(words, panel); } };
  if (mode === "tr" && v.p) {
    const p = h("p", "fa");
    for (const s of v.p) {
      if (typeof s === "string") { p.append(s); continue; }
      const k = s.l || "none"; if (s.l) counts[k] = (counts[k] || 0) + 1;
      const b = h("button", "seg L-" + k, s.t); b.type = "button"; b.setAttribute("aria-expanded", "false");
      b.onclick = () => toggleSel(row, ".w,.seg", b, panel, pn => {
        pn.append(h("h4", null, s.l ? h("span", "tag " + s.l, LAB[s.l][0]) : null, s.t), h("div", null, rich(s.g)));
      });
      p.append(b);
    }
    row.append(p, panel);
    const tools = h("div", "vtools");
    if (v.w.length) {
      const wb = h("button", null, "واژه‌به‌واژه"); wb.type = "button";
      wb.onclick = () => { if (words) { words.hidden = !words.hidden; } else showWords(); wb.textContent = words.hidden ? "واژه‌به‌واژه" : "بستنِ واژه‌ها"; };
      tools.append(wb);
    }
    if (v.r) { const d = h("details", "x", h("summary", null, "چرا چنین خواندیم")); v.r.forEach(t => d.append(h("p", null, rich(t)))); tools.append(d); }
    if (tools.childNodes.length) row.append(tools);
  } else {
    for (const w of v.w) if (w[2]) counts[w[2]] = (counts[w[2]] || 0) + 1;
    row.append(panel); showWords();
  }
  return row;
}
function summaryBoxes(S) {
  const out = [];
  if (S.msg && S.msg.length) out.push(h("section", "box", h("h2", null, "پیامِ سوره"), ...S.msg.map(t => h("p", null, rich(t)))));
  else if (S.notes && S.notes.length) out.push(h("section", "box", h("h2", null, "خلاصه"), h("ul", null, ...S.notes.map(t => h("li", null, rich(t))))));
  if (S.find && S.find.length) {
    const box = h("section", "box", h("h2", null, "آنچه فهمِ آیه‌ای را عوض می‌کند"));
    for (const t of S.find) {
      const m = t.match(/^(?:[\d۰-۹]+\.\s*)?\*\*(.+?)\*\*\s*(.*)$/);
      if (m) box.append(h("details", "find", h("summary", null, rich(m[1], false)), h("div", null, rich(m[2]))));
      else box.append(h("p", null, rich(t)));
    }
    out.push(box);
  }
  return out;
}
function viewSurah(IX, S, mode, verse) {
  const i = S.n - 1, prev = IX.s[i - 1], next = IX.s[i + 1];
  document.title = `سورهٔ ${S.name} — قرآن به روایتِ قرآن`;
  const counts = {};
  const box = h("div", "verses");
  const sec = new Map((S.sec || []).map(([a, t]) => [a, t]));
  const ends = (S.sec || []).map(([a], k, arr) => [a, k + 1 < arr.length ? arr[k + 1][0] - 1 : S.v.length]);
  for (const v of S.v) {
    if (mode === "tr" && sec.has(v.n)) {
      const e = ends.find(([a]) => a === v.n)[1];
      const hd = h("h3", "sec", sec.get(v.n), h("small", "ltr", `${fa(S.n)}:${fa(v.n)}${e > v.n ? "–" + fa(e) : ""}`)); hd.id = `s${v.n}`;
      box.append(hd);
    }
    box.append(verseRow(S, v, mode, counts));
  }
  const modes = h("div", "modes");
  if (S.st === "tr") {
    const ctl = h("div", "seg-ctl"); ctl.setAttribute("role", "group"); ctl.setAttribute("aria-label", "نما");
    for (const [k, t] of [["tr", "ترجمه"], ["w", "واژه‌به‌واژه"]]) {
      const b = h("button", null, t); b.type = "button"; b.setAttribute("aria-pressed", String(mode === k));
      b.onclick = () => { if (mode !== k) location.hash = k === "w" ? `#/${S.n}/w` : `#/${S.n}`; };
      ctl.append(b);
    }
    modes.append(ctl);
  }
  if (S.hand) modes.append(link(S.hand, null, "نسخهٔ دست‌ساز، با گواهِ هر تکه"));
  const kids = [
    h("nav", "bar", link("#/", null, "☰ فهرست"), h("span", "nm", `${fa(S.n)}. ${S.name}`), h("span", "sp"),
      prev ? link(`#/${prev.n}`, null, `→ ${prev.name}`) : null, next ? link(`#/${next.n}`, null, `${next.name} ←`) : null),
    h("header", "hero",
      h("p", "eyebrow", `سورهٔ ${fa(S.n)} · ${fa(S.v.length)} آیه`),
      h("h1", null, S.name),
      S.title ? h("p", "lead", rich(S.title)) : null,
      h("div", "meta", S.st === "tr" ? h("span", "badge", "ترجمهٔ روان از واژه‌نامه") : h("span", "badge w", "واژه‌به‌واژه"),
        S.rev ? h("span", "badge rev", "واژه‌ها بازبینی‌شده") : null)),
    ...summaryBoxes(S)
  ];
  if (S.st !== "tr") kids.push(h("p", "warn", h("b", null, S.rev ? "واژه‌های این سوره یک بار یک‌به‌یک با آیه‌شان سنجیده شده‌اند؛ شاید چندتایی خطا مانده باشد. " : "این سوره هنوز خوانده و ترجمه نشده. "),
    "معنای زیرِ هر واژه را برنامه از واژه‌نامه آورده؛ رنگ می‌گوید پشتوانهٔ آن معنا در کلِ قرآن چقدر است، نه اینکه در همین آیه سنجیده شده."));
  if (mode === "tr" && S.sec && S.sec.length > 1)
    kids.push(h("section", "box", h("h2", null, "بخش‌ها"), h("div", "toc", ...S.sec.map(([a, t]) => link(`#/${S.n}/${a}`, null, h("b", null, fa(a)), t)))));
  kids.push(modes, legend(counts), box);
  if (S.unk && S.unk.length) kids.push(h("section", "box", h("h2", null, "آنچه نمی‌دانیم"), h("ul", null, ...S.unk.map(t => h("li", null, rich(t))))));
  kids.push(h("p", "legend", mode === "tr" ? "روی تکهٔ رنگی بزن تا ببینی چرا مطمئن نیستیم؛ «واژه‌به‌واژه» معنا و گواهِ هر واژه را نشان می‌دهد. متنِ داخلِ پرانتز افزودهٔ مترجم است." : "روی هر واژه بزن تا شرح و آیه‌های گواهش را ببینی. ‹…› ضمیرِ چسبیده است."));
  kids.push(h("nav", "pager", prev ? link(`#/${prev.n}`, null, h("small", null, "سورهٔ پیش"), `${fa(prev.n)}. ${prev.name}`) : h("span"),
    next ? link(`#/${next.n}`, "nx", h("small", null, "سورهٔ بعد"), `${fa(next.n)}. ${next.name}`) : null));
  kids.push(h("footer", null, "قرائتِ قرآن با قرآن · ", link("https://t.me/RedemptionTreatise", null, "@RedemptionTreatise")));
  app.replaceChildren(...kids);
  cur = {n: S.n, mode};
  jump(verse);
}
function jump(verse) {
  if (!verse) { window.scrollTo(0, 0); return; }
  const el = document.getElementById(`v${verse}`);
  if (!el) return;
  el.scrollIntoView({block: "center"});
  el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
}

// ——— دربارهٔ پروژه ———
function viewAbout(B) {
  document.title = "این پروژه چیست؟ — قرآن به روایتِ قرآن";
  const kids = [h("nav", "bar", link("#/", null, "☰ فهرست"), h("span", "nm", "دربارهٔ پروژه"), h("span", "sp"))];
  let box = null;
  for (const b of B) {
    if (b.t) kids.push(h("header", "hero", h("p", "eyebrow", "قرآن به روایتِ قرآن"), h("h1", null, b.t)));
    else if (b.h) { box = h("section", "box", h("h2", null, b.h)); kids.push(box); }
    else {
      const el = b.ul ? h("ul", null, ...b.ul.map(t => h("li", null, rich(t)))) : h("p", box ? null : "lead", rich(b.p));
      if (box) box.append(el); else kids.push(el);
    }
  }
  kids.push(h("p", "lead", link("#/", "more", "→ رفتن به سوره‌ها"), " · ", link("#/progress", "more", "پیشرفتِ واژه‌نامه ←")),
    h("footer", null, "کانال: ", link("https://t.me/RedemptionTreatise", null, "@RedemptionTreatise")));
  app.replaceChildren(...kids);
  window.scrollTo(0, 0);
}

// ——— پیشرفتِ واژه‌نامه ———
const TK = {"علم": "ilm", "ظن قوی": "qavi", "ظن": "zann", "ظن ضعیف": "zaif"};
const nf = n => fa(Number(n).toLocaleString("en").replace(/,/g, "٬")).replace(".", "٫");
const short = j => j.split(" ").slice(0, 2).join(" ");
function chart(P, kind) {
  // kind "area": فهمیده‌ها به تفکیکِ اطمینان (انباشته) · "bars": تغییرِ هر روز
  const D = P.days, W = 640, H = kind === "area" ? 260 : 200, L = 40, R = 10, T = 12, B = 26;
  const box = h("div", "chart"), tip = h("div", "tip"); tip.hidden = true;
  const sv = (k, a) => `<${k} ${Object.entries(a).map(([x, v]) => `${x}="${v}"`).join(" ")}/>`;
  const tx = (x, y, s, a = "middle", st = "") => `<text x="${x}" y="${y}" text-anchor="${a}"${st ? ` class="${st}"` : ""}>${s}</text>`;
  const ev = Math.ceil(D.length / 6);
  let g = "", xs;
  if (kind === "area") {
    const max = Math.max(...D.map(d => d.n)) * 1.08, y = v => H - B - v / max * (H - T - B);
    const x = i => D.length < 2 ? (W + L) / 2 : L + i * (W - L - R) / (D.length - 1);
    const st = Math.pow(10, Math.floor(Math.log10(max / 4))), k = [1, 2, 5, 10].find(k => max / (k * st) <= 5) * st;
    for (let v = 0; v <= max; v += k) g += sv("line", {x1: L, x2: W - R, y1: y(v), y2: y(v), class: "gl"}) + tx(L - 6, y(v) + 4, nf(v), "end");
    let base = D.map(() => 0);
    for (let j = P.tiers.length - 1; j >= 0; j--) {
      const top = D.map((d, i) => base[i] + d.tiers[j]);
      g += sv("polygon", {points: top.map((v, i) => `${x(i)},${y(v)}`).concat(base.map((v, i) => `${x(i)},${y(v)}`).reverse()).join(" "), class: "a " + TK[P.tiers[j]]});
      base = top;
    }
    g += sv("polyline", {points: D.map((d, i) => `${x(i)},${y(d.n)}`).join(" "), class: "tot"});
    xs = D.map((_, i) => x(i));
  } else {
    const pos = D.map(d => d.new + d.up), neg = D.map(d => d.lost + d.down);
    const mp = Math.max(1, ...pos), tot = (mp + Math.max(...neg)) * 1.1, s = v => v / tot * (H - T - B), z = T + s(mp * 1.06);
    const x = i => L + (i + .5) * (W - L - R) / D.length, bw = Math.min(34, (W - L - R) / D.length - 6);
    g += sv("line", {x1: L, x2: W - R, y1: z, y2: z, class: "zl"});
    D.forEach((d, i) => {
      const a = s(d.new), b = s(d.up), c = s(neg[i]), X = x(i) - bw / 2;
      if (a) g += sv("rect", {x: X, y: z - a, width: bw, height: a, rx: 3, class: "b new"});
      if (b) g += sv("rect", {x: X, y: z - a - b - (a ? 2 : 0), width: bw, height: b, rx: 3, class: "b up"});
      if (c) g += sv("rect", {x: X, y: z + 2, width: bw, height: c, rx: 3, class: "b lost"});
      if (pos[i]) g += tx(x(i), z - a - b - 6, nf(d.new), "middle", "val");
    });
    xs = D.map((_, i) => x(i));
  }
  D.forEach((d, i) => { if (i % ev === 0 || i === D.length - 1) g += tx(xs[i], H - 7, short(d.j)); });
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${kind === "area" ? "شمارِ واژه‌های فهمیده در هر روز" : "تغییرِ هر روز"}">${g}<line class="cross" y1="${T}" y2="${H - B}" visibility="hidden"/></svg>`;
  box.append(tip);
  const svg = box.firstChild, cross = svg.lastChild;
  const show = e => {
    const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
    let i = 0; xs.forEach((v, j) => { if (Math.abs(v - px) < Math.abs(xs[i] - px)) i = j; });
    const d = D[i];
    cross.setAttribute("x1", xs[i]); cross.setAttribute("x2", xs[i]); cross.setAttribute("visibility", "visible");
    tip.replaceChildren(h("b", null, d.j), ...(kind === "area"
      ? [h("div", null, `فهمیده: ${nf(d.n)}`), ...P.tiers.map((t, j) => h("div", null, h("i", "sw " + TK[t]), `${t}: ${nf(d.tiers[j])}`))]
      : [h("div", null, h("i", "sw new"), `تازه: ${nf(d.new)}`), h("div", null, h("i", "sw up"), `اطمینانِ بالاتر: ${nf(d.up)}`),
         h("div", null, h("i", "sw lost"), `پایین‌تر یا رفته: ${nf(d.down + d.lost)}`)]));
    tip.hidden = false;
    const br = box.getBoundingClientRect();
    tip.style.left = Math.max(4, Math.min(e.clientX - br.left + 12, br.width - tip.offsetWidth - 4)) + "px";
    tip.style.top = Math.max(0, e.clientY - br.top - tip.offsetHeight - 12) + "px";
  };
  svg.addEventListener("pointermove", show); svg.addEventListener("pointerdown", show);
  svg.addEventListener("pointerleave", () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); });
  return box;
}
function viewProgress(P) {
  document.title = "پیشرفتِ واژه‌نامه — قرآن به روایتِ قرآن";
  const D = P.days, last = D[D.length - 1];
  const kpi = (b, s) => h("div", "kpi", h("b", null, b), h("span", null, s));
  const lab = t => h("span", "lab " + (TK[t] || "unk"), t);
  const group = (title, rows, f) => {
    if (!rows.length) return null;
    const N = 30, box = h("div", "grp", h("h3", null, `${title} (${nf(rows.length)})`));
    const add = rs => rs.forEach(r => box.insertBefore(h("div", "pw", ...f(r)), more));
    const more = h("button", "showall", `همهٔ ${nf(rows.length)} واژه`); more.type = "button";
    box.append(more); add(rows.slice(0, N));
    if (rows.length > N) more.onclick = () => { add(rows.slice(N)); more.remove(); }; else more.remove();
    return box;
  };
  const day = (d, open) => {
    const det = h("details", "find day"); det.open = open;
    det.append(h("summary", null, h("b", null, d.j), h("span", "c", ` فهمیده ${nf(d.n)} · تازه ${nf(d.new)}` + (d.up ? ` · بالاتر ${nf(d.up)}` : "") + (d.down + d.lost ? ` · پایین/رفته ${nf(d.down + d.lost)}` : ""))));
    let filled = false;
    det.addEventListener("toggle", async () => {
      if (filled || !det.open) return; filled = true;
      if (!(d.new + d.up + d.down + d.lost)) { det.append(h("p", "c", "در این روز معنایی عوض نشد.")); return; }
      const wait = h("p", "c", "در حالِ بارگذاری…"); det.append(wait);
      let L;
      try { L = await get(`progress-${d.d}`); } catch (e) { wait.textContent = "بارگذاری نشد؛ روز را ببند و دوباره باز کن."; filled = false; delete cache[`progress-${d.d}`]; return; }
      wait.remove(); d = {...d, ...L};
      det.append(...[group("تازه فهمیده", d.new, r => [ar(r[0], "pa"), lab(r[1]), h("span", "pr", r[2])]),
        group("اطمینانِ بالاتر", d.up, r => [ar(r[0], "pa"), h("span", null, lab(r[1]), " ← ", lab(r[2])), h("span", "pr", r[3])]),
        group("اطمینانِ پایین‌تر", d.down, r => [ar(r[0], "pa"), h("span", null, lab(r[1]), " ← ", lab(r[2])), h("span", "pr", r[3])]),
        group("از دست رفته", d.lost, r => [ar(r[0], "pa"), lab(r[1]), h("span", "pr", "")])].filter(Boolean));
    });
    if (open) det.dispatchEvent(new Event("toggle"));
    return det;
  };
  app.replaceChildren(
    h("nav", "bar", link("#/", null, "☰ فهرست"), h("span", "nm", "پیشرفتِ واژه‌نامه"), h("span", "sp")),
    h("header", "hero", h("p", "eyebrow", "قرآن به روایتِ قرآن"), h("h1", null, "چند واژه را فهمیده‌ایم؟"),
      h("p", "lead", "«فهمیده» یعنی واژه‌ای که معنایش از خودِ قرآن درآمده، با هر درجه‌ای از اطمینان جز «ناشناخته». هر روز آخرین وضعِ آن روز است.")),
    h("div", "kpis", kpi(nf(last.n), `از ${nf(P.lem)} واژهٔ قرآن (${fa((last.n / P.lem * 100).toFixed(1)).replace(".", "٫")}٪)`),
      kpi(fa(String(last.cov).replace(".", "٫")) + "٪", "از واژه‌های متن (با تکرار) معنا دارد"),
      kpi(nf(last.tiers[0] + last.tiers[1]), "با اطمینانِ «علم» یا «ظنِ قوی»")),
    h("section", "box", h("h2", null, "واژه‌های فهمیده، به تفکیکِ اطمینان"),
      h("div", "legend", ...P.tiers.map(t => h("span", null, h("i", "sw " + TK[t]), t))), chart(P, "area")),
    h("section", "box", h("h2", null, "تغییرِ هر روز"),
      h("div", "legend", h("span", null, h("i", "sw new"), "تازه فهمیده"), h("span", null, h("i", "sw up"), "اطمینانِ بالاتر"), h("span", null, h("i", "sw lost"), "پایین‌تر یا رفته")), chart(P, "bars")),
    h("section", "box", h("h2", null, "روز به روز"), h("p", "c", "در هر روز پرکاربردترین واژه‌ها اول آمده‌اند."), ...D.slice().reverse().map((d, k) => day(d, k === 0))),
    h("footer", null, "کانال: ", link("https://t.me/RedemptionTreatise", null, "@RedemptionTreatise")));
  window.scrollTo(0, 0);
}

// ——— مسیر ———
let IXP = null;
async function route() {
  const m = location.hash.match(/^#\/(\d{1,3})(?:\/(w))?(?:\/(\d{1,3}))?/);
  try {
    IXP = IXP || get("index");
    const IX = await IXP;
    if (location.hash === "#/about") {
      if (!cur) listScroll = window.scrollY;
      if (inTG && tg.BackButton) tg.BackButton.show();
      viewAbout(await get("about")); cur = {n: 0}; return;
    }
    if (location.hash === "#/progress") {
      if (!cur) listScroll = window.scrollY;
      if (inTG && tg.BackButton) tg.BackButton.show();
      viewProgress(await get("progress")); cur = {n: 0}; return;
    }
    if (!m) {
      if (inTG && tg.BackButton) tg.BackButton.hide();
      viewIndex(IX); cur = null; return;
    }
    if (!cur) listScroll = window.scrollY;
    const n = +m[1];
    if (n < 1 || n > 114) { location.hash = "#/"; return; }
    if (inTG && tg.BackButton) tg.BackButton.show();
    const S = await get(pad(n));
    const mode = S.st !== "tr" || m[2] ? "w" : "tr";
    if (cur && cur.n === n && cur.mode === mode) { jump(m[3] && +m[3]); return; }
    viewSurah(IX, S, mode, m[3] && +m[3]);
  } catch (e) {
    const rb = h("button", null, "دوباره"); rb.type = "button"; rb.onclick = route;
    app.replaceChildren(h("p", "err", "بارگذاری نشد. اینترنت را ببین و دوباره بزن. ", rb));
    delete cache.index; IXP = null;
  }
}
window.addEventListener("hashchange", route);
route();
})();
