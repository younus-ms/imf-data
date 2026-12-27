/* ============================================================================
   صندوق النقد الدولي — مصر والعالم في أرقام  ·  The IMF and Egypt in numbers
   Single-file offline app built from an IMF Data (SDMX) snapshot.
   Part 1: data, language, formatting, small helpers, charts.
   ========================================================================== */
(function () {
"use strict";

var D = JSON.parse(document.getElementById("imf-data").textContent);
var META = D.meta, SER = D.series;
var IND = {}, CODES = [], CTY = {}, CTC = [];
META.indicators.forEach(function (i) { IND[i.code] = i; CODES.push(i.code); });
META.countries.forEach(function (c) { CTY[c.code] = c; CTC.push(c.code); });
var PROJ_DS = META.projection_datasets || [], PROJ_FROM = META.proj_from || 9999, EST_FROM = META.estimate_from || 9999;

/* ---------- language ---------- */
var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
var DEFLANG = lsGet("imf.deflang", "ar") === "en" ? "en" : "ar";
var LANG = lsGet("imf.lang", DEFLANG) === "en" ? "en" : "ar";
function isAr() { return LANG === "ar"; }
function t(a, b) { return LANG === "ar" ? a : b; }
function cname(c) { return LANG === "ar" ? CTY[c].ar : CTY[c].en; }
function iname(code) { var i = IND[code]; return LANG === "ar" ? i.ar : i.en; }
function iunit(code) { var i = IND[code]; return LANG === "ar" ? i.unit_ar : i.unit_en; }
function idims(code) { var i = IND[code]; return LANG === "ar" ? i.dims_ar : i.dims_en; }
function idef(code) { var i = IND[code]; return LANG === "ar" ? i.def_ar : i.def_en; }
function inote(code) { var i = IND[code]; return LANG === "ar" ? i.note_ar : i.note_en; }

/* ---------- DOM ---------- */
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function nd(s) { return '<bdi class="nd">' + s + "</bdi>"; }

/* ---------- numbers ---------- */
function fmt(v, dec) {
  if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) return "—";
  var d = dec === undefined ? 2 : dec;
  var x = Number(v), a = Math.abs(x);
  if (a >= 1000 && d > 0 && dec === undefined) d = 0;
  return x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function fmt0(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  var d = dec === undefined ? 1 : dec;
  var n = Number(v);
  var s = n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  /* never print a negative zero, but never drop the sign of a real negative number */
  if (s.charAt(0) === "-" && Math.abs(n) < 0.5 * Math.pow(10, -d)) s = s.slice(1);
  return s;
}
function sgn(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  var d = dec === undefined ? 1 : dec;
  if (Math.abs(v) < 0.5 * Math.pow(10, -d)) return fmt0(0, d);   /* never a signed zero */
  return (v > 0 ? "+" : "−") + fmt0(Math.abs(v), d);
}
function pct(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : fmt0(v, dec === undefined ? 1 : dec) + "%"; }
function isMoney(code) { return IND[code] && IND[code].unit_en === "USD"; }
/* money in words: billions / millions, so a table cell stays readable */
function fmtMoney(v, withUnit) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  var a = Math.abs(v), s;
  if (a >= 1e9) s = fmt0(v / 1e9, 2) + " " + t("مليار", "bn");
  else if (a >= 1e6) s = fmt0(v / 1e6, 1) + " " + t("مليون", "mn");
  else s = fmt0(v, 0);
  return withUnit ? s + " " + t("دولار", "USD") : s;
}
function fmtV(code, v) { return isMoney(code) ? fmtMoney(v, false) : fmt0(v, IND[code].dec); }
function unitShort(code) { return isMoney(code) ? t("مليار دولار", "bn USD") : iunit(code); }

/* ---------- series access: a missing year is simply absent ---------- */
function obj(code, cty) { return (SER[code] && SER[code][cty]) || null; }
function years(code, cty) {
  var o = obj(code, cty); if (!o) return [];
  return Object.keys(o).map(Number).sort(function (a, b) { return a - b; });
}
function val(code, cty, y) {
  var o = obj(code, cty); if (!o) return null;
  var v = o[y]; return v === undefined ? null : v;
}
function latest(code, cty, yMax) {
  var ys = years(code, cty);
  if (yMax !== undefined) ys = ys.filter(function (y) { return y <= yMax; });
  if (!ys.length) return null;
  var y = ys[ys.length - 1];
  return { y: y, v: val(code, cty, y) };
}
function earliest(code, cty, yMin) {
  var ys = years(code, cty);
  if (yMin !== undefined) ys = ys.filter(function (y) { return y >= yMin; });
  if (!ys.length) return null;
  var y = ys[0];
  return { y: y, v: val(code, cty, y) };
}
function coverage(code, cty) {
  var ys = years(code, cty);
  if (!ys.length) return { n: 0, y0: null, y1: null, missing: [], span: 0 };
  var y0 = ys[0], y1 = ys[ys.length - 1], miss = [];
  for (var y = y0; y <= y1; y++) if (val(code, cty, y) === null) miss.push(y);
  return { n: ys.length, y0: y0, y1: y1, missing: miss, span: y1 - y0 + 1 };
}
function chg(code, cty, y0, y1) {
  var a = earliest(code, cty, y0), b = latest(code, cty, y1);
  if (!a || !b || a.y === b.y) return { ok: false };
  var n = b.y - a.y;
  return {
    ok: true, a: a.v, b: b.v, y0: a.y, y1: b.y, n: n, d: b.v - a.v,
    pct: a.v !== 0 ? ((b.v - a.v) / Math.abs(a.v)) * 100 : null,
    cagr: a.v > 0 && b.v > 0 ? Math.pow(b.v / a.v, 1 / n) - 1 : null
  };
}
/* measured-only helpers: never let a projection be treated as an observation */
function isProj(code, y) { return PROJ_DS.indexOf(IND[code].ds) >= 0 && y >= PROJ_FROM; }
function isEst(code, y) { return PROJ_DS.indexOf(IND[code].ds) >= 0 && y >= EST_FROM && y < PROJ_FROM; }
function lastMeasured(code, cty) { return latest(code, cty, PROJ_FROM - 1); }
/* a year where the source rebased the series: the published change for that year is an artefact */
var BREAKS = META.breaks || [];
function isBreak(code, cty, y) {
  for (var i = 0; i < BREAKS.length; i++) if (BREAKS[i].code === code && BREAKS[i].cty === cty && BREAKS[i].year === y) return BREAKS[i];
  return null;
}
function latestClean(code, cty, yMax) {
  var ys = years(code, cty);
  if (yMax !== undefined) ys = ys.filter(function (y) { return y <= yMax; });
  for (var i = ys.length - 1; i >= 0; i--) {
    if (!isBreak(code, cty, ys[i])) return { y: ys[i], v: val(code, cty, ys[i]) };
  }
  return null;
}
function yearTag(code, y) {
  if (isProj(code, y)) return '<span class="badge proj">' + t("إسقاط", "projection") + "</span>";
  if (isEst(code, y)) return '<span class="badge">' + t("تقدير", "estimate") + "</span>";
  return "";
}
function rankAt(code, yMax, dir) {
  var rows = [];
  CTC.forEach(function (c) {
    var L = latestClean(code, c, yMax);
    if (L && L.v !== null) rows.push({ cty: c, y: L.y, v: L.v });
  });
  rows.sort(function (a, b) { return dir === "asc" ? a.v - b.v : b.v - a.v; });
  rows.forEach(function (r, i) { r.rank = i + 1; });
  return rows;
}
function rankOf(code, cty, yMax, dir) {
  var rows = rankAt(code, yMax, dir);
  for (var i = 0; i < rows.length; i++) if (rows[i].cty === cty) return rows[i];
  return null;
}
function pearson(pairs) {
  var n = pairs.length; if (n < 3) return null;
  var sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  pairs.forEach(function (p) { sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; syy += p[1] * p[1]; sxy += p[0] * p[1]; });
  var num = n * sxy - sx * sy;
  var den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  return den === 0 ? null : num / den;
}
function median(arr) {
  var a = arr.slice().sort(function (x, y) { return x - y; });
  if (!a.length) return null;
  var m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function mean(arr) {
  if (!arr.length) return null;
  var s = 0; arr.forEach(function (x) { s += x; });
  return s / arr.length;
}
function sd(arr) {
  if (arr.length < 2) return null;
  var m = mean(arr), s = 0;
  arr.forEach(function (x) { s += (x - m) * (x - m); });
  return Math.sqrt(s / (arr.length - 1));
}
/* shared years for two series of one country, measured only */
function pairYears(c1, c2, cty, yMax) {
  var out = [];
  years(c1, cty).forEach(function (y) {
    if (yMax !== undefined && y > yMax) return;
    var a = val(c1, cty, y), b = val(c2, cty, y);
    if (a !== null && b !== null) out.push([y, a, b]);
  });
  return out;
}

/* ---------- fragments ---------- */
function prov(code, y, extra) {
  var i = IND[code];
  var s = nd(code) + " · " + (y ? nd(String(y)) : t("كل السنوات", "all years")) +
    " · " + esc(i.ds.replace(":", " · "));
  if (extra) s += " · " + extra;
  return '<div class="prov">' + s + "</div>";
}
function figs(items) {
  var h = '<div class="figs">';
  items.forEach(function (f) {
    h += '<div class="fig"><div class="fl">' + f[0] + '</div><div class="fv">' + f[1] +
      (f[2] ? '<span class="fu">' + f[2] + "</span>" : "") + "</div>" +
      (f[3] ? '<div class="fn">' + f[3] + "</div>" : "") + "</div>";
  });
  return h + "</div>";
}
function formula(txt) { return '<div class="formula">' + esc(txt) + "</div>"; }
function note(txt, cls) { return '<div class="note' + (cls ? " " + cls : "") + '">' + txt + "</div>"; }
function concl(txt) { return '<div class="concl"><span class="cl">' + t("الخلاصة", "Conclusion") + "</span>" + txt + "</div>"; }
function cap(txt) { return '<div class="cap">' + txt + "</div>"; }
function tbl(headers, rows, cls) {
  var h = '<div class="scroll"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>";
  headers.forEach(function (x) { h += "<th>" + x + "</th>"; });
  h += "</tr></thead><tbody>";
  rows.forEach(function (r) {
    h += "<tr>";
    r.forEach(function (cell, i) {
      if (cell && typeof cell === "object" && cell.html !== undefined) h += "<td" + (cell.cls ? ' class="' + cell.cls + '"' : "") + ">" + cell.html + "</td>";
      else h += "<td" + (i > 0 ? ' class="num"' : "") + ">" + cell + "</td>";
    });
    h += "</tr>";
  });
  return h + "</tbody></table></div>";
}
function toast(msg) {
  var box = el("toast"); if (!box) return;
  box.textContent = msg; box.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { box.classList.remove("on"); }, 2600);
}
function csvDownload(name, rows) {
  var out = rows.map(function (r) {
    return r.map(function (c) {
      var s = c === null || c === undefined ? "" : String(c);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(",");
  }).join("\r\n");
  var blob = new Blob(["\ufeff" + out], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(t("تم تنزيل الملف: ", "File downloaded: ") + name);
}

/* ============================================================================
   Charts (inline SVG, no libraries)
   ========================================================================== */
function niceTicks(min, max, count) {
  var span = max - min;
  if (span <= 0) span = Math.abs(max) || 1;
  var step = Math.pow(10, Math.floor(Math.log(span / count) / Math.LN10));
  var err = (span / count) / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var out = [], v = Math.ceil(min / step) * step;
  for (; v <= max + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
/* lines: [{label,color,pts:[[year,value|null]],dash,width}] ; opts.projFrom draws a marker line */
function svgLine(lines, opts) {
  opts = opts || {};
  var W = 940, H = opts.height || 330, ml = 62, mr = 18, mt = 16, mb = 36;
  var y0 = opts.y0, y1 = opts.y1, dec = opts.dec === undefined ? 1 : opts.dec;
  var scale = opts.scale || 1;
  var all = [];
  lines.forEach(function (L) { L.pts.forEach(function (p) { if (p[1] !== null && p[1] !== undefined) all.push(p[1] / scale); }); });
  if (!all.length) return '<div class="note">' + t("لا توجد بيانات للرسم.", "No data to plot.") + "</div>";
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.08 || 1;
  lo = lo - pad; hi = hi + pad;
  if (opts.zeroFloor && lo > 0) lo = 0;
  var ticks = niceTicks(lo, hi, 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  function X(y) { return ml + ((y - y0) / Math.max(1, y1 - y0)) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - lo) / (hi - lo)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  ticks.forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec" stroke-width="1"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + fmt0(v, Math.abs(hi - lo) < 6 ? 1 : 0) + "</text>";
  });
  if (lo < 0 && hi > 0) s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#9fb0ba" stroke-width="1.2"/>';
  var steps = [1, 2, 5, 10, 20, 25, 50], step = steps[steps.length - 1];
  for (var si = 0; si < steps.length; si++) { if ((y1 - y0) / steps[si] <= 9) { step = steps[si]; break; } }
  for (var yy = y0; yy <= y1; yy += step) {
    s += '<text x="' + X(yy).toFixed(1) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11" fill="#5a6a76">' + yy + "</text>";
  }
  if (opts.projFrom && opts.projFrom >= y0 && opts.projFrom <= y1) {
    var px = X(opts.projFrom).toFixed(1);
    s += '<line x1="' + px + '" x2="' + px + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#a9551a" stroke-width="1" stroke-dasharray="3 4" opacity=".55"/>';
    s += '<text x="' + (Number(px) + 5) + '" y="' + (mt + 11) + '" font-size="10.5" fill="#a9551a">' + esc(t("من هنا: إسقاط", "from here: projection")) + "</text>";
  }
  lines.forEach(function (L) {
    var d = "", open = false;
    L.pts.forEach(function (p) {
      if (p[1] === null || p[1] === undefined) { open = false; return; }
      d += (open ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1] / scale).toFixed(1) + " ";
      open = true;
    });
    s += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + (L.width || 2.2) + '"' +
      (L.dash ? ' stroke-dasharray="6 5"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    L.pts.forEach(function (p) {
      if (p[1] === null || p[1] === undefined) return;
      s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1] / scale).toFixed(1) + '" r="' + (L.dot === false ? 0 : 2.3) + '" fill="' + L.color + '">' +
        "<title>" + esc(L.label + " · " + p[0] + ": " + fmt0(p[1] / scale, dec)) + "</title></circle>";
    });
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function legend(lines) {
  var h = '<div class="legend">';
  lines.forEach(function (L) {
    h += '<span><i style="background:' + L.color + (L.dash ? ";background:repeating-linear-gradient(90deg," + L.color + " 0 5px,transparent 5px 9px)" : "") + '"></i>' + esc(L.label) + "</span>";
  });
  return h + "</div>";
}
var COLORS = ["#0d6b62", "#1f4e79", "#a9551a", "#6b4c9a", "#2b7a3d", "#8c2f39", "#3d6d8c", "#7a5c2e"];
function ctyColor(c) { var i = CTC.indexOf(c); return COLORS[i < 0 ? 0 : i % COLORS.length]; }
/* horizontal bars; values may be negative (deficits, balances) */
function svgBars(items, opts) {
  opts = opts || {};
  var dec = opts.dec === undefined ? 1 : opts.dec;
  var W = 940, rowH = 34, ml = opts.ml || 170, mr = 104, mt = 10, mb = 28;
  var H = mt + items.length * rowH + mb;
  var hi = Math.max.apply(null, items.map(function (x) { return x.v; }));
  var lo = Math.min.apply(null, items.map(function (x) { return x.v; }));
  var span = (hi - Math.min(lo, 0)) || 1;
  /* room for negative bars so they never run under the country labels */
  var negShare = lo < 0 ? Math.abs(lo) / span : 0;
  var mlEff = ml + negShare * (W - ml - mr) * 0.92;
  var plotW = W - mlEff - mr;
  function X(v) { return mlEff + ((v - Math.min(lo, 0)) / span) * plotW; }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 8, w = Math.abs(X(it.v) - X(0)), x = it.v >= 0 ? X(0) : X(it.v);
    s += '<text x="' + (ml - 10) + '" y="' + (y + 15) + '" text-anchor="end" font-size="12" fill="#0f1d26">' + esc(it.label) + "</text>";
    s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(1, w).toFixed(1) + '" height="20" rx="3" fill="' + it.color + '"><title>' +
      esc(it.label + " · " + it.year + ": " + fmt0(it.v, dec)) + "</title></rect>";
    var tx = it.v >= 0 ? (x + w + 8) : (x - 8);
    s += '<text x="' + tx.toFixed(1) + '" y="' + (y + 15) + '" text-anchor="' + (it.v >= 0 ? "start" : "end") + '" font-size="12" fill="#2f404b">' + fmt0(it.v, dec) +
      ' <tspan fill="#5a6a76" font-size="10.5">' + esc(String(it.year)) + "</tspan></text>";
  });
  s += '<line x1="' + X(0).toFixed(1) + '" x2="' + X(0).toFixed(1) + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#9fb0ba"/>';
  return s + "</svg>";
}
function explainHtml(e) {
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" + t(e.where[0], e.where[1]) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
var EX = {};
function ex(key) { return explainHtml(EX[key]); }
function indEx(code) {
  var i = IND[code];
  return explainHtml({
    what: [idef(code), idef(code)],
    ana: [t("زي ما تقيس حرارة الجسم بميزان واحد ثابت: الرقم يقارن حالتك بمقياس معروف، مش بيشرح سبب الحرارة.",
           "Like taking a temperature with one fixed thermometer: the number compares you with a known scale, it does not explain the cause.")],
    where: [t("صندوق النقد الدولي، مجموعة " + i.ds + "، مفتاح السحب ", "IMF, dataset " + i.ds + ", request key ") + i.api_key +
            t(" · آخر سحب للبيانات " + META.retrieved_utc.slice(0, 10), " · data pulled " + META.retrieved_utc.slice(0, 10)) + " · " + idims(code),
            "IMF, dataset " + i.ds + ", request key " + i.api_key + " · data pulled " + META.retrieved_utc.slice(0, 10) + " · " + idims(code)],
    why: [inote(code), inote(code)]
  });
}

/* ============================================================================
   Part 2: plain-language explanations for every screen, chart, table, control
   ========================================================================== */
EX["screen:overview"] = {
  what: ["الصفحة دي بتجمع آخر رقم نشره صندوق النقد في 8 مؤشرات أساسية لمصر: التضخم، سعر الصرف، الاحتياطيات، عجز الموازنة، الدين، الحساب الجاري، النمو، والبطالة. كل رقم مكتوب تحته اسم مؤشره وسنته.",
         "This page gathers the latest number the IMF published for eight headline indicators for Egypt: inflation, the exchange rate, reserves, the budget balance, debt, the current account, growth and unemployment. Under every figure sit its indicator name and year."],
  ana: ["زي لوحة عدادات عربية واحدة: بتوريك السرعة والبنزين والحرارة في نظرة، ومابتشرحش الموتور.",
         "Like the dashboard of a car: it shows speed, fuel and temperature at a glance, and does not explain the engine."],
  where: ["كل رقم مسحوب من واجهة صندوق النقد البرمجية (SDMX) ومخزّن جوه الملف؛ مفيش أي طلب شبكة وقت التشغيل.",
          "Every number was pulled from the IMF's SDMX API and stored inside this file; there is no network request at run time."],
  why: ["عشان تعرف وضع مصر في دقيقة واحدة، وتعرف منين تبدأ لو عايز تفهم حاجة معينة. كل رقم بيفتح على شاشته بالتفصيل.",
        "So you can see where Egypt stands in a minute, and know where to start if one number needs explaining. Each figure opens onto its own screen."]
};
EX["screen:series"] = {
  what: ["شاشة السلاسل بتوريك مؤشراً واحداً عبر السنين، لدولة أو أكثر، سنة بسنة، بالرسم والجدول. أي سنة مش منشورة بتفضل فراغ ومش بتتملى.",
         "The series screen shows one indicator across the years for one or more countries, year by year, as a chart and a table. A year the source did not publish stays a gap and is not filled."],
  ana: ["زي سجل درجات لواحد في مادة واحدة عبر سنين الدراسة: بتشوف المسار كله، مش الدرجة الأخيرة بس.",
         "Like one student's marks in one subject across school years: you see the whole path, not only the last mark."],
  where: ["الخط من اللقطة المخزّنة في الملف. كل نقطة سنة منشورة فعلاً؛ لو الخط وقف، معناها إن السنة دي مش موجودة في المصدر.",
          "The line comes from the snapshot stored in the file. Every dot is a published year; where the line stops, that year is absent from the source."],
  why: ["الاتجاه أهم من الرقم الواحد: رقم عالي سنة واحدة قد يكون استثناء، لكن مسار صاعد 10 سنين حاجة تانية.",
        "The direction matters more than a single number: one high year can be an exception, a ten-year climb is something else."]
};
EX["screen:compare"] = {
  what: ["بتقارن نفس المؤشر بين 8 دول، كل دولة بآخر سنة عندها. مش كل الأعمدة من نفس السنة، وسنة كل رقم مكتوبة جنبه.",
         "It compares one indicator across eight countries, each at its own latest year. The bars are not all from the same year, and each number carries its year."],
  ana: ["زي ما تقارن طول أطفال في فصل: كل طفل اتقاس في عيد ميلاده الأخير، مش في نفس اليوم.",
         "Like comparing the heights of children in a class: each was measured at their last birthday, not on the same day."],
  where: ["نفس المؤشر ونفس الوحدة من صندوق النقد لكل الدول. لو مؤشر مش موجود لدولة، الدولة مش بتظهر في الرسم.",
          "The same indicator and unit from the IMF for every country. If a country has no data for an indicator, it does not appear in the chart."],
  why: ["المقارنة هي اللي بتحول الرقم لمعنى: 30% تضخم رقم كبير، لكن كام مقارنة بالجيران؟",
        "Comparison is what turns a number into meaning: 30% inflation is a big number, but how big next to the neighbours?"]
};
EX["screen:simulate"] = {
  what: ["شاشة الحساب: بتاخد آخر رقم مقاس، ومعدل تغيير تختاره أنت، وبتطلع مسار بالمعدل ده. النتيجة معادلة ظاهرة، ومش رقم منشور من صندوق النقد.",
         "The arithmetic screen: it takes the last measured value, a rate of change you choose, and produces a path at that rate. The result is a visible formula, not a number the IMF published."],
  ana: ["زي ما تحسب مبلغ التوفير لو حطيت مبلغ ثابت كل شهر بفايدة ثابتة: النتيجة صح حسابياً، لكن مش تنبؤ بمستقبلك.",
         "Like working out savings if you set aside a fixed amount each month at a fixed interest rate: the arithmetic is right, but it is not a forecast of your future."],
  where: ["نقطة البداية من اللقطة المخزّنة. المعدل من اختيارك أو معدل تاريخي محسوب من نفس البيانات. مفيش أي رقم إسقاط منسوب لصندوق النقد.",
          "The starting point comes from the stored snapshot. The rate is your choice or a historical rate computed from the same data. No projected number is attributed to the IMF."],
  why: ["عشان تشوف حساسية الرقم: لو التضخم نزل 5% في السنة بدل 20%، فين يوصل بعد 5 سنين؟ ده بيساعد على الأسئلة، مش بيجاوبها.",
        "To see how sensitive a number is: if inflation falls 5% a year instead of 20%, where does it land in five years? It helps form questions, not answer them."]
};
EX["screen:analyses"] = {
  what: ["تحليلات مرقّمة، كل واحد بيحسب أرقامه من اللقطة المخزّنة، وبيعرض المعادلة والافتراض والخلاصة المكتوبة. مفيش أي استنتاج عن الأسباب.",
         "Numbered analyses, each computing its figures from the stored snapshot and showing the formula, the assumption and a written conclusion. None of them infers causes."],
  ana: ["زي تقرير محاسب: كل بند وراه رقم ومعادلة، وتقدر تراجع كل خطوة بنفسك.",
         "Like an accountant's report: every line has a number and a formula behind it, and you can recheck each step yourself."],
  where: ["من نفس البيانات المخزّنة في الملف. لو تحليل بيستخدم مؤشرين، المؤشرين مكتوبين تحته، وكل رقم فيهم بسنتته.",
          "From the same data stored in the file. When an analysis uses two indicators, both are named under it, and every figure carries its year."],
  why: ["عشان الرقم يبقى قابل للمراجعة والنقاش: تعرف هو اتحسب إزاي، وتقدر تشك فيه وفي افتراضه.",
        "So a number can be reviewed and argued with: you see how it was computed, and you can question it and its assumption."]
};
EX["screen:sources"] = {
  what: ["مين نشر البيانات، إزاي اتسحبت وبأي مفتاح أبعاد، إيه ترخيصها بالحرف، وأي حدود لازم تعرفها قبل ما تستخدم أي رقم.",
         "Who published the data, how it was pulled and with which dimension key, what its licence says word for word, and which limits to know before using any number."],
  ana: ["زي صفحة المصادر في بحث: من غيرها الرقم بيبقى بلا سند.",
         "Like the references page of a paper: without it a number has no backing."],
  where: ["روابط الواجهة البرمجية نفسها مكتوبة في الصفحة، وتقدر تفتحها وتقارن أي رقم في دقيقة.",
          "The API links themselves are printed on the page, so you can open one and check any number in a minute."],
  why: ["لأن الثقة في رقم بتبدأ من معرفة مصدره وشروطه، مش من شكله.",
        "Because trusting a number starts with knowing its source and its terms, not its appearance."]
};
EX["chart:overview-infl"] = {
  what: ["التضخم السنوي في مصر (متوسط سنوي) مقابل وسيط الدول السبع المقارنة، كل سنة برقمها.",
         "Egypt's annual inflation (period average) against the median of the seven comparison countries, each year with its number."],
  ana: ["زي ما تقارن حرارة طفلك بمتوسط الفصل: المهم مش الرقم لوحده، لكن بعده عن المجموعة.",
         "Like comparing your child's temperature with the class average: what matters is the distance from the group, not the number alone."],
  where: ["مؤشر CPI_INFL لمصر من مجموعة أسعار المستهلك؛ الوسيط محسوب من نفس المؤشر لكل الدول اللي عندها رقم في السنة دي.",
          "Indicator CPI_INFL for Egypt from the CPI dataset; the median is computed from the same indicator for every country with a value in that year."],
  why: ["التضخم هو أسرع طريقة لتآكل القوة الشرائية، والفرق عن الجيران بيشرح ضغط سعر الصرف.",
        "Inflation is the fastest way purchasing power erodes, and the gap to peers explains pressure on the exchange rate."]
};
EX["chart:overview-debt"] = {
  what: ["إجمالي دين الحكومة العامة كنسبة من الناتج لمصر مقابل وسيط الدول المقارنة، من قاعدة آفاق الاقتصاد العالمي.",
         "General government gross debt as a share of GDP for Egypt against the peer median, from the World Economic Outlook database."],
  ana: ["زي ما تقيس دين البيت بالنسبة لدخله السنوي: 100 ألف دين على دخل 100 ألف سنة صعبة، ونفس المبلغ على دخل مليون سنة سهلة.",
         "Like measuring a household's debt against its annual income: 100k of debt on 100k of income is hard, the same amount on a million is easy."],
  where: ["مؤشر WEO_DEBT لكل الدول. السنوات من 2026 إسقاط من الصندوق ومعلَّمة في الرسم.",
          "Indicator WEO_DEBT for every country. Years from 2026 are IMF projections and are marked on the chart."],
  why: ["الدين بالنسبة للناتج هو الرقم اللي بيحدد حجم الفاتورة وقدرة الدولة على الاستدانة أكثر.",
        "Debt relative to GDP is what sets the size of the interest bill and how much more the state can borrow."]
};
EX["chart:series"] = {
  what: ["خط لكل دولة مختارة، المحور الأفقي سنين والمحور الرأسي قيمة المؤشر بوحدته.",
         "One line per selected country, years on the horizontal axis and the indicator's value in its own unit on the vertical axis."],
  ana: ["زي رسم بياني لسعر حاجة في كذا محل عبر السنين: بتبان الاتجاهات والانقطاعات.",
         "Like charting the price of one item in several shops across the years: trends and breaks become visible."],
  where: ["اللقطة المخزّنة. النقط هي سنوات منشورة فقط، والخط بيقف عند السنة الناقصة ويكمل بعدها.",
          "The stored snapshot. Dots are published years only; the line stops at a missing year and resumes after it."],
  why: ["لأن شكل المسار بيقول حاجات الرقم الواحد مايقولهاش: انقلاب، استقرار، أو تقطع.",
        "Because the shape of a path says things a single number cannot: a reversal, stability, or a break."]
};
EX["chart:compare"] = {
  what: ["أعمدة أفقية، عمود لكل دولة، طوله قيمة المؤشر في آخر سنة متاحة عندها. المحور بيبدأ من الصفر، والقيم السالبة بتترسم على الشمال.",
         "Horizontal bars, one per country, its length the indicator's value in that country's latest available year. The axis starts at zero and negative values are drawn to the left."],
  ana: ["زي ما تصفّ أعمدة بمسمار واحد في الأرض: الطول هو المقارنة، والمسافة عن المسمار هي الفرق.",
         "Like pegs in the ground at one baseline: length is the comparison, distance from the peg is the difference."],
  where: ["نفس المؤشر لكل الدول، من صندوق النقد. سنة كل عمود مكتوبة في الجدول تحته.",
          "The same indicator for every country, from the IMF. Each bar's year is printed in the table beneath."],
  why: ["المقارنة بتوريك موقع الدولة في مجموعة، وهو اللي بيحدد لو الرقم شاذ ولا طبيعي.",
        "The comparison shows where a country sits in a group, which is what tells an outlier from a normal reading."]
};
EX["chart:sim"] = {
  what: ["الخط المتصل بيانات منشورة، والمتقطع حساب البرنامج بالمعدل اللي في الخانة. النقط بعد سنة الأساس مش منشورة.",
         "The solid line is published data; the dashed line is the app's arithmetic at the rate in the box. Points after the base year are not published numbers."],
  ana: ["زي ما تمد خط المسطرة على آخر نقطتين وتشوف هو هيوصل فين: الخط مش جزء من الرسم الأصلي.",
         "Like laying a ruler along the last two points to see where it lands: the extension is not part of the original drawing."],
  where: ["نقطة البداية من اللقطة؛ المعدل من اختيارك أو محسوب تاريخياً. المعادلة مكتوبة تحت الرسم بالحرف.",
          "The starting point comes from the snapshot; the rate is your choice or computed from history. The formula is printed under the chart."],
  why: ["لأن السؤال «لو استمر المعدل ده» سؤال حسابي مفيد، بشرط إنك تعرف إنه مش تنبؤ.",
        "Because “if this rate continues” is a useful arithmetic question, provided you know it is not a forecast."]
};
EX["table:coverage"] = {
  what: ["لكل مؤشر: أول سنة فيها رقم، آخر سنة، عدد السنوات اللي فيها رقم، والسنوات الناقصة بالاسم.",
         "For each indicator: the first year with a value, the last year, how many years carry a value, and the missing years by name."],
  ana: ["زي كشف حضور: بيقول إمتى بدأ وإمتى آخر مرة، وأنهي حصص غاب فيها.",
         "Like an attendance sheet: when it started, when it last appeared, and which sessions it missed."],
  where: ["محسوب من اللقطة نفسها، مش من المصدر مباشرة؛ هو وصف للي عندنا في الملف.",
          "Computed from the snapshot itself, not from the source; it describes what is in this file."],
  why: ["عشان تعرف قبل ما تقارن: هل السنة اللي بتبص عليها موجودة فعلاً لكل الدول؟",
        "So you know before comparing: does the year you are looking at actually exist for every country?"]
};
EX["table:series"] = {
  what: ["نفس أرقام الرسم في جدول، سنة في كل صف، ودولة في كل عمود. الشرطة معناها «مفيش رقم منشور»، مش صفر.",
         "The same numbers as the chart in a table, one year per row and one country per column. A dash means “no published number”, not zero."],
  ana: ["زي ما تكتب أرقام الرسم في دفتر: نفس المعلومات، لكن تقدر تقراها بالظبط وتنقلها.",
         "Like copying a chart's numbers into a notebook: the same information, but readable exactly and transferable."],
  where: ["اللقطة المخزّنة، بلا أي تعديل.",
          "The stored snapshot, with no adjustment."],
  why: ["عشان التقريب في الرسم مش دقيق؛ الجدول هو اللي بيتنقل منه رقم.",
        "Because a chart's position is not precise; the table is what a number is copied from."]
};
EX["table:compare"] = {
  what: ["قيمة كل دولة، سنتها، عدد سنواتها المتاحة، وفرقها عن أعلى وأقل دولة في نفس المؤشر.",
         "Each country's value, its year, how many years it has, and its distance from the highest and lowest country on the same indicator."],
  ana: ["زي ترتيب في مسابقة: الرقم لوحده مش كفاية، الترتيب والمسافة عن اللي بعده هما اللي بيقولوا حاجة.",
         "Like results in a race: the number alone is not enough; the order and the gap to the next are what speak."],
  where: ["محسوب من القيم المعروضة في نفس الجدول، مش من سنة موحدة.",
          "Computed from the values shown in the same table, not from one common year."],
  why: ["عشان تعرف حجم الفرق قبل ما تقرر إنه مهم ولا لا.",
        "So you know the size of a gap before deciding whether it matters."]
};
EX["ctl:indicator"] = {
  what: ["اختيار المؤشر بيغيّر الرسم والجدول مع بعض. المؤشرات مرتبة بأسمائها الرسمية عند صندوق النقد، ووحدتها مكتوبة جنبها.",
         "Choosing an indicator changes both the chart and the table. Indicators are listed under their official IMF names, with their unit beside them."],
  ana: ["زي ما تختار المادة اللي عايز تشوف درجاتها.",
         "Like choosing which subject's marks you want to see."],
  where: ["كل مؤشر اتسحب من مجموعة واحدة في صندوق النقد، ومفتاح السحب مكتوب في صفحة المصادر.",
          "Each indicator was pulled from one IMF dataset, and the request key is printed on the sources screen."],
  why: ["لأن المقارنة بين مؤشرين مختلفين بلا معنى؛ الاختيار بيحدد الوحدة والمقياس.",
        "Because comparing two different indicators is meaningless; the choice fixes the unit and the scale."]
};
EX["ctl:countries"] = {
  what: ["بتشغّل أو تقفل خط دولة في الرسم. مصر بتفضل دايمة عشان هي محور التطبيق.",
         "Switches a country's line on or off. Egypt always stays on because it is the app's focus."],
  ana: ["زي ما تشيل خط من رسم بإيدك عشان تشوف الباقي أوضح.",
         "Like removing a line from a drawing by hand so the rest is clearer."],
  where: ["الدول الثمانية: مصر والسعودية والمغرب والأردن وتركيا وجنوب أفريقيا وليبيا والسودان — نفس مجموعة المقارنة في مشاريع البيانات المفتوحة التانية، مع جيران مصر.",
          "The eight countries: Egypt, Saudi Arabia, Morocco, Jordan, Türkiye, South Africa, Libya and Sudan — the same peer set as the other open-data projects, plus Egypt's neighbours."],
  why: ["عشان الرسم اللي فيه 8 خطوط بيبقى مزدحم؛ أقل خطوط أوضح.",
        "Because eight lines at once is crowded; fewer is clearer."]
};
EX["ctl:export"] = {
  what: ["زر التنزيل بيطلع ملف CSV بترميز UTF-8 مع علامة BOM، يعني بيفتح عربي صح في Excel مباشرة.",
         "The download button produces a UTF-8 CSV with a BOM, which opens Arabic correctly in Excel directly."],
  ana: ["زي ما تصوّر صفحة من كتاب: نفس المحتوى، بس في إيدك.",
         "Like photocopying a page: the same content, but in your hands."],
  where: ["البيانات اللي في الشاشة نفسها، مش كل اللقطة (اللقطة كلها ليها زر في صفحة المصادر).",
          "The data on that screen, not the whole snapshot (the whole snapshot has its own button on the sources screen)."],
  why: ["عشان أي تحليل جاد بيتعمل في Excel أو برنامج إحصائي، والأرقام لازم تطلع من غير ما حد يعيد كتابتها.",
        "Because serious analysis happens in Excel or a stats package, and numbers must leave without being retyped."]
};
EX["ctl:year"] = {
  what: ["بيحدد أول سنة في الرسم والجدول. القيمة الافتراضية أول سنة فيها بيانات للمؤشر.",
         "Sets the first year shown in the chart and table. The default is the indicator's first year with data."],
  ana: ["زي ما تقرر تقرا الفصل من أوله ولا من نصه.",
         "Like deciding whether to read a chapter from the start or the middle."],
  where: ["نفس السلسلة المخزّنة؛ القص بيغيّر اللي بيتعرض، مش اللي محفوظ.",
          "The same stored series; trimming changes what is shown, not what is stored."],
  why: ["عشان السنين القديمة جداً أحياناً بتخفي شكل العشرين سنة الأخيرة.",
        "Because very old years sometimes hide the shape of the last twenty."]
};
EX["sim:debt"] = {
  what: ["حساب مسار الدين كنسبة من الناتج: آخر نسبة دين، عجز الموازنة اللي تختاره، ونمو الناتج الاسمي اللي تختاره.",
         "Arithmetic for a debt path as a share of GDP: the latest debt ratio, a budget deficit you choose, and a nominal GDP growth rate you choose."],
  ana: ["زي بالونة فيها هوا: العجز بيزوّد الهوا، ونمو الاقتصاد بيكبّر البالونة نفسها فبيقلل نسبة الهوا للبالونة.",
         "Like a balloon with air in it: the deficit adds air, while growth makes the balloon itself bigger, which lowers the air-to-balloon ratio."],
  where: ["نسبة الدين من WEO_DEBT والعجز من FM_BAL؛ النمو الاسمي محسوب من GDP_XDC لو موجود، أو تختاره أنت.",
          "The debt ratio comes from WEO_DEBT and the deficit from FM_BAL; nominal growth is computed from GDP_XDC where available, or chosen by you."],
  why: ["عشان تفهم إن الدين مايتحركش بالعجز لوحده: الفرق بين فايدة الدين ونمو الاقتصاد هو اللي بيحدد الاتجاه.",
        "To see that debt does not move with the deficit alone: the gap between the interest rate and growth decides the direction."]
};
EX["method:source"] = {
  what: ["صندوق النقد الدولي ينشر بياناته الإحصائية عبر بوابة data.imf.org وواجهة SDMX 2.1 البرمجية، وكل مجموعة لها رقم إصدار وتاريخ نشر.",
         "The IMF publishes its statistical data through data.imf.org and an SDMX 2.1 API, and each dataset carries a version number and a publication date."],
  ana: ["زي ما تاخد ماء من الحنفية الرئيسية مش من زجاجة حد تاني: المصدر الأصلي بيقلل احتمال الغلط.",
         "Like taking water from the mains rather than someone else's bottle: the original source reduces the chance of error."],
  where: ["كل مؤشر مسحوب بمفتاح أبعاد صريح مكتوب في صفحة المصادر، ومحفوظ في الملف مع بصمة SHA-256 لملف الرد.",
          "Every indicator was pulled with an explicit dimension key printed on the sources screen, and stored with a SHA-256 fingerprint of the response file."],
  why: ["عشان أي رقم في التطبيق يقدر أي حد يتأكد منه من المصدر في دقيقة.",
        "So anyone can verify any number in the app against the source in a minute."]
};
EX["method:licence"] = {
  what: ["صندوق النقد مش بيستخدم رخصة كرييتيف كومنز. عنده «شروط خاصة للبيانات الإحصائية» منشورة في صفحة حقوق النشر، وبتسمح بالتنزيل والنسخ والاشتقاق والنشر مع نسبة العمل للصندوق.",
         "The IMF does not use a Creative Commons licence. It has “Special Terms for Statistical Data” on its copyright page, which allow downloading, copying, derivative works and distribution with attribution to the IMF."],
  ana: ["زي مكتبة بتسمح لك تصوّر صفحات بشرط إنك تكتب اسم الكتاب على كل صورة.",
         "Like a library that lets you photocopy pages on condition you write the book's name on every copy."],
  where: ["النص الكامل في صفحة IMF Copyright and Usage، والاقتباس الحرفي موجود في صفحة المصادر جوه التطبيق.",
          "The full text is on the IMF Copyright and Usage page, and the exact wording is quoted on the sources screen inside the app."],
  why: ["عشان تعرف بالظبط إيه المسموح وإيه اللي محتاج إذن قبل ما تنشر أو تستخدم البيانات في سياق تجاري.",
        "So you know exactly what is allowed and what needs permission before publishing or using the data commercially."]
};
EX["method:limits"] = {
  what: ["الحدود الفنية للبيانات: تعريفات مختلفة بين الدول، سنوات ناقصة، إسقاطات مختلطة بالمقاس، وتجميعات مش قابلة للجمع.",
         "The technical limits of the data: differing definitions between countries, missing years, projections mixed with measurements, and aggregates that cannot be added up."],
  ana: ["زي ما تقارن أسعار بقالة في بلدين بعملتين مختلفتين: لازم تعرف إيه اللي بيتقارن فعلاً.",
         "Like comparing grocery prices in two countries with different currencies: you must know what is actually being compared."],
  where: ["مكتوبة من قراءة وصف كل مجموعة في المصدر، مش تخميناً.",
          "Written from reading each dataset's description in the source, not guessed."],
  why: ["عشان ماتبنيش قرار على رقم معناه مختلف عن اللي انت فاكره.",
        "So you do not build a decision on a number that means something different from what you assume."]
};
EX["method:formula"] = {
  what: ["كل معادلة في التطبيق مكتوبة بخط ثابت، وبتحط فيها الأرقام الفعلية المستخدمة، فتقدر تعيد الحساب بنفسك.",
         "Every formula in the app is printed in a fixed-width block with the actual numbers substituted, so you can redo the arithmetic yourself."],
  ana: ["زي فاتورة فيها سعر الوحدة والكمية والإجمالي: تقدر تتأكد من الإجمالي بضربة واحدة.",
         "Like an invoice showing unit price, quantity and total: you can check the total in one step."],
  where: ["المعادلات محسوبة داخل البرنامج من اللقطة المخزّنة؛ مفيش أي رقم محسوب مسبقاً ومخزّن كأنه منشور.",
          "The formulas are computed inside the app from the stored snapshot; no computed number is stored as if it were published."],
  why: ["عشان أي حد يقدر يراجع الحساب بدل ما يثق فيه.",
        "So anyone can recheck the arithmetic instead of trusting it."]
};

/* ============================================================================
   Part 3: shell — tabs, header, language, routing
   ========================================================================== */
var TABS = [
 { id: "overview", ar: "نظرة عامة", en: "Overview" },
 { id: "series", ar: "السلاسل الزمنية", en: "Series" },
 { id: "compare", ar: "مقارنة الدول", en: "Country comparison" },
 { id: "simulate", ar: "محاكاة", en: "Simulation" },
 { id: "analyses", ar: "التحليلات", en: "Analyses" },
 { id: "sources", ar: "المصادر والمنهج", en: "Sources & method" }
];
var state = {
 screen: "overview",
 ind: "CPI_INFL",
 sel: { EGY: true, SAU: true, MAR: true, JOR: true, TUR: true, ZAF: true, LBY: false, SDN: false },
 sim: { ind: "CPI_INFL", cty: "EGY", horizon: 2030, rate: null, target: null },
 debt: { cty: "EGY", deficit: null, growth: null, horizon: 2030 },
 res: { cab: null, impG: null, hz: 2030, target: 6 },
 pcap: { rate: null, year: 2040, target: null },
 price: { rate: null, year: 2035, mult: 2 },
 anaQ: ""
};
function setHash() {
  var h = "#" + state.screen;
  if (state.screen === "series" || state.screen === "compare") h += "/" + state.ind;
  try { history.replaceState(null, "", h); } catch (e) {}
}
function readHash() {
  var h = (location.hash || "").replace(/^#/, "");
  if (!h) return;
  var parts = h.split("/");
  for (var i = 0; i < TABS.length; i++) if (TABS[i].id === parts[0]) state.screen = parts[0];
  if (parts[0] === "a" && parts[1]) { state.screen = "analyses"; state.jump = Number(parts[1]); return; }
  if (parts[1] && IND[parts[1]]) state.ind = parts[1];
}
function renderTabs() {
  var box = el("tabs"); if (!box) return;
  box.innerHTML = TABS.map(function (x) {
    return '<button type="button" role="tab" id="tab-' + x.id + '" data-tab="' + x.id + '" aria-selected="' +
      (state.screen === x.id ? "true" : "false") + '">' + esc(t(x.ar, x.en)) + "</button>";
  }).join("");
}
function renderHead() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAr() ? "rtl" : "ltr";
  document.title = t("صندوق النقد الدولي — مصر والعالم في أرقام", "The IMF — Egypt and the world in numbers");
  var ti = el("appTitle"); if (ti) ti.textContent = t("صندوق النقد الدولي", "IMF Data");
  var sub = el("appSub");
  if (sub) sub.textContent = t("مصر والعالم في أرقام · بيانات SDMX · لقطة " + META.retrieved_utc.slice(0, 10),
                              "Egypt and the world in numbers · SDMX data · snapshot " + META.retrieved_utc.slice(0, 10));
  var lbl = el("lblDefault"); if (lbl) lbl.textContent = t("اللغة الافتراضية", "Default language");
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === LANG ? "true" : "false");
  });
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
}
function setLang(l) { LANG = l === "en" ? "en" : "ar"; lsSet("imf.lang", LANG); render(); }
function setDefLang(l) { DEFLANG = l === "en" ? "en" : "ar"; lsSet("imf.deflang", DEFLANG); setLang(DEFLANG); }
function renderFoot() {
  var f = el("foot"); if (!f) return;
  f.innerHTML = '<div class="foot-in">' + t(
    "المصدر: صندوق النقد الدولي، بيانات إحصائية عبر واجهة SDMX — «شروط خاصة للبيانات الإحصائية» (نسبة العمل للصندوق، وأي تحويل يُذكر، والاستخدام التجاري يحتاج إذناً من copyright@imf.org). اللقطة: " + META.retrieved_utc.slice(0, 10) +
    ". البرنامج يعمل بالكامل بدون إنترنت من بيانات مخزّنة داخله، وكل رقم فيه يحمل اسم مؤشره وسنته.",
    "Source: International Monetary Fund, statistical data via its SDMX API — “Special Terms for Statistical Data” (attribution to the IMF, any transformation stated, and commercial reuse needs permission from copyright@imf.org). Snapshot: " + META.retrieved_utc.slice(0, 10) +
    ". The app runs fully offline from data stored inside it, and every figure names its indicator and year.") + "</div>";
}

/* ---------- shared chart series ---------- */
function peerMedian(code, y, exclude) {
  var a = [];
  CTC.forEach(function (c) {
    if (c === exclude) return;
    if (isBreak(code, c, y)) return;
    var v = val(code, c, y);
    if (v !== null) a.push(v);
  });
  return a.length ? median(a) : null;
}
function peerMedianSeries(code, y0, y1, exclude) {
  var pts = [];
  for (var y = y0; y <= y1; y++) pts.push([y, peerMedian(code, y, exclude)]);
  return pts;
}
function rangePts(code, cty, y0, y1) {
  var pts = [];
  for (var y = y0; y <= y1; y++) pts.push([y, val(code, cty, y)]);
  return pts;
}

/* ============================================================================
   Part 4: screens — overview, series, comparison
   ========================================================================== */
var KPI = ["CPI_INFL", "FX", "RES", "FM_BAL", "WEO_DEBT", "BOP_CAB", "WEO_GDPG", "WEO_UNEMP"];

function kpiCard(code) {
  var L = LM(code, "EGY");
  if (!L) return '<div class="card kpi"><div class="n">' + esc(iname(code)) + "</div><div class=\"v\">—</div></div>";
  var i = IND[code];
  var shown = isMoney(code) ? fmt0(L.v / 1e9, 2) : fmt0(L.v, i.dec);
  return '<div class="card kpi">' +
    '<div class="n">' + esc(iname(code)) + "</div>" +
    '<div class="v">' + shown + '<span class="u">' + esc(isMoney(code) ? t("مليار دولار", "bn USD") : unitShort(code)) + "</span></div>" +
    prov(code, L.y, t("مصر", "Egypt") + " " + yearTag(code, L.y)) +
    indEx(code) + "</div>";
}
function overviewFacts() {
  var items = [];
  var infl = latest("CPI_INFL", "EGY");
  var med = infl ? peerMedian("CPI_INFL", infl.y, "EGY") : null;
  if (infl && med !== null) items.push(t(
    "التضخم في مصر " + pct(infl.v, 1) + " سنة " + infl.y + "، ووسيط الدول السبع المقارنة " + pct(med, 1) + " في نفس السنة؛ الفرق " + sgn(infl.v - med, 1) + " نقطة مئوية.",
    "Egypt's inflation was " + pct(infl.v, 1) + " in " + infl.y + ", against a peer median of " + pct(med, 1) + " that year; the gap is " + sgn(infl.v - med, 1) + " percentage points."));
  var fx = chg("FX", "EGY", 2015, 9999);
  if (fx.ok) items.push(t(
    "الجنيه كان " + fmt0(fx.a, 2) + " لكل دولار سنة " + fx.y0 + " و" + fmt0(fx.b, 2) + " سنة " + fx.y1 + "؛ يعني " + pct(fx.pct, 0) + " زيادة في السعر بالجنيه (فقدان قيمة).",
    "The pound stood at " + fmt0(fx.a, 2) + " per dollar in " + fx.y0 + " and " + fmt0(fx.b, 2) + " in " + fx.y1 + ", a " + pct(fx.pct, 0) + " rise in the pound price of a dollar (a loss of value)."));
  var res = latest("RES", "EGY"), imp = res ? val("ITG_M", "EGY", res.y) : null;
  if (res && imp) items.push(t(
    "الاحتياطيات الرسمية " + fmtMoney(res.v, true) + " في " + res.y + "، أي " + fmt0(res.v / (imp / 12), 1) + " شهر واردات بمتوسط واردات نفس السنة.",
    "Official reserves were " + fmtMoney(res.v, true) + " in " + res.y + ", equal to " + fmt0(res.v / (imp / 12), 1) + " months of imports at that year's monthly import bill."));
  var bal = lastMeasured("FM_BAL", "EGY"), debt = lastMeasured("WEO_DEBT", "EGY");
  if (bal && debt) items.push(t(
    "عجز الحكومة العامة " + pct(bal.v, 1) + " من الناتج (" + bal.y + ")، وإجمالي الدين " + pct(debt.v, 1) + " من الناتج (" + debt.y + ").",
    "The general government deficit was " + pct(bal.v, 1) + " of GDP (" + bal.y + ") and gross debt " + pct(debt.v, 1) + " of GDP (" + debt.y + ")."));
  var ca = latest("BOP_CAB", "EGY"), gdp = ca ? val("WEO_GDP", "EGY", ca.y) : null;
  if (ca && gdp) items.push(t(
    "الحساب الجاري " + fmtMoney(ca.v, true) + " سنة " + ca.y + "، أي " + pct((ca.v / gdp) * 100, 1) + " من الناتج بالدولار؛ والتحويلات الشخصية وحدها " + fmtMoney(val("BOP_REMIT", "EGY", ca.y), true) + ".",
    "The current account was " + fmtMoney(ca.v, true) + " in " + ca.y + ", or " + pct((ca.v / gdp) * 100, 1) + " of GDP in dollars; personal transfers alone brought in " + fmtMoney(val("BOP_REMIT", "EGY", ca.y), true) + "."));
  return items;
}
function viewOverview() {
  var h = "<h2>" + t("مصر في ثمانية أرقام", "Egypt in eight numbers") + "</h2>" +
    '<p class="lede">' + t("آخر رقم نشره صندوق النقد لكل مؤشر، مع اسم المؤشر وسنته تحت كل رقم. افتح «شرح مبسط» تحت أي رقم لو عايز تعرف هو بيقيس إيه بالظبط.",
      "The latest number the IMF published for each indicator, with the indicator's name and year under every figure. Open “Plain explanation” under any figure to see exactly what it measures.") + "</p>" + ex("screen:overview");
  h += '<div class="grid g4">' + KPI.map(kpiCard).join("") + "</div>";

  var items = overviewFacts();
  if (items.length) {
    h += '<div class="card"><h3>' + t("خمس جمل محسوبة من الأرقام فوق", "Five sentences computed from the numbers above") + "</h3>" +
      '<ul class="plain">' + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
      cap(t("كل جملة محسوبة من اللقطة المخزّنة، وكل رقم فيها مذكور بسنتته؛ مفيش استنتاج عن الأسباب.",
            "Each sentence is computed from the stored snapshot, and every number in it carries its year; none infers a cause.")) + "</div>";
  }

  var y0 = 2010, y1 = 2025;
  var l1 = [{ label: t("مصر", "Egypt"), color: COLORS[0], pts: rangePts("CPI_INFL", "EGY", y0, y1) },
            { label: t("وسيط الدول السبع", "Peer median"), color: COLORS[2], pts: peerMedianSeries("CPI_INFL", y0, y1, "EGY"), dash: true }];
  h += '<div class="card"><h3>' + t("التضخم: مصر مقابل وسيط الجيران", "Inflation: Egypt against the peer median") + "</h3>" +
    legend(l1) + svgLine(l1, { y0: y0, y1: y1, dec: 1, aria: t("التضخم", "Inflation") }) +
    cap(t("مؤشر <code>CPI_INFL</code>، " + y0 + "–" + y1 + "، متوسط سنوي. الوسيط محسوب من نفس المؤشر للدول السبع الأخرى في كل سنة على حدة.",
          "Indicator <code>CPI_INFL</code>, " + y0 + "–" + y1 + ", annual average. The median is computed from the same indicator for the seven other countries, year by year.")) +
    ex("chart:overview-infl") + "</div>";

  var l2 = [{ label: t("مصر", "Egypt"), color: COLORS[0], pts: rangePts("WEO_DEBT", "EGY", 2000, 2031) },
            { label: t("وسيط الدول السبع", "Peer median"), color: COLORS[2], pts: peerMedianSeries("WEO_DEBT", 2000, 2031, "EGY"), dash: true }];
  h += '<div class="card"><h3>' + t("دين الحكومة: مصر مقابل وسيط الجيران", "Government debt: Egypt against the peer median") + "</h3>" +
    legend(l2) + svgLine(l2, { y0: 2000, y1: 2031, dec: 1, projFrom: PROJ_FROM, aria: t("الدين", "Debt") }) +
    cap(t("مؤشر <code>WEO_DEBT</code>، نسبة من الناتج، 2000–2031. الخط الرأسي المتقطع عند " + PROJ_FROM + " بيفصل المقاس عن إسقاطات الصندوق.",
          "Indicator <code>WEO_DEBT</code>, percent of GDP, 2000–2031. The vertical dashed line at " + PROJ_FROM + " separates measured values from IMF projections.")) +
    ex("chart:overview-debt") + "</div>";

  var rows = CODES.map(function (code) {
    var c = coverage(code, "EGY");
    var withData = CTC.filter(function (k) { return years(code, k).length > 0; }).length;
    return [esc(iname(code)) + '<div class="prov">' + nd(code) + "</div>",
      c.y0 === null ? "—" : String(c.y0), c.y1 === null ? "—" : String(c.y1), String(c.n),
      String(withData) + " / " + CTC.length,
      c.missing.length ? '<span class="badge missing">' + c.missing.length + "</span>" : '<span class="badge">0</span>',
      c.missing.length ? c.missing.join(", ") : t("لا يوجد", "none")];
  });
  h += '<div class="card"><h3>' + t("تغطية البيانات", "Data coverage") + "</h3>" +
    tbl([t("المؤشر", "Indicator"), t("أول سنة", "First year"), t("آخر سنة", "Last year"), t("سنوات فيها رقم (مصر)", "Years with a value (Egypt)"),
         t("دول عندها بيانات", "Countries with data"), t("سنوات ناقصة (مصر)", "Missing years (Egypt)"), t("السنوات الناقصة", "The missing years")], rows) +
    cap(t("محسوب من اللقطة المخزّنة. «سنوات ناقصة» هي سنوات بين أول وآخر سنة منشورة وليس فيها رقم — مش أصفار، ومش مقدَّرة.",
          "Computed from the stored snapshot. “Missing years” are years between the first and last published year that carry no value — not zeros, and not estimated.")) +
    ex("table:coverage") +
    '<div class="ctl-notes">' + ex("ctl:export") + '<button type="button" class="dl" data-csv="coverage">' +
    t("تنزيل جدول التغطية CSV", "Download coverage CSV") + "</button></div></div>";
  return h;
}

/* ---------------- series ---------------- */
function viewSeries() {
  var code = state.ind, i = IND[code];
  var R = { y0: i.y0, y1: i.y1 };
  var startOpts = [R.y0].concat([1990, 2000, 2010, 2015, 2020].filter(function (y) { return y > R.y0 && y < R.y1; }));
  var from = state.from !== undefined && state.from >= R.y0 ? state.from : Math.max(R.y0, 2000);
  if (from > R.y1) from = R.y0;
  var sel = CTC.filter(function (c) { return state.sel[c]; });
  var scale = isMoney(code) ? 1e9 : 1;
  var lines = sel.map(function (c) {
    var pts = [];
    for (var y = from; y <= R.y1; y++) pts.push([y, val(code, c, y)]);
    return { label: cname(c), color: ctyColor(c), pts: pts };
  });
  var h = "<h2>" + t("السلاسل الزمنية", "Time series") + "</h2>" +
    '<p class="lede">' + t("اختر مؤشراً ودولاً، وشوف كل سنة برقمها. الفراغات بتفضل فراغات، وإسقاطات الصندوق معلَّمة بخط رأسي متقطع.",
      "Pick an indicator and countries, and see every year with its number. Gaps stay gaps, and IMF projections are marked with a vertical dashed line.") + "</p>" + ex("screen:series");
  h += '<div class="card"><div class="controls">' +
    '<div class="ctl-h">' + t("اختيارات هذا الرسم", "This chart's settings") + "</div>" +
    '<div class="ctl-row"><div class="fld"><label for="indSel">' + t("المؤشر", "Indicator") + '</label><select id="indSel">' +
    CODES.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + " (" + esc(unitShort(c)) + ")</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label for="fromSel">' + t("من سنة", "From year") + '</label><select id="fromSel">' +
    startOpts.map(function (y) { return '<option value="' + y + '"' + (y === from ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label>' + t("الدول", "Countries") + '</label><div class="chips" id="ctyChips">' +
    CTC.map(function (c) { return '<button type="button" class="chip" data-cty="' + c + '" aria-pressed="' + (state.sel[c] ? "true" : "false") + '">' + esc(cname(c)) + "</button>"; }).join("") +
    "</div></div></div>" +
    '<div class="ctl-notes">' + ex("ctl:indicator") + ex("ctl:countries") + ex("ctl:year") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(code) + " · " + esc(i.en) + " · " + esc(iunit(code)) + (scale > 1 ? " · " + esc(t("الرسم بالمليار دولار", "chart in billions of USD")) : "") + "</span></div>" +
    legend(lines) + svgLine(lines, { y0: from, y1: R.y1, dec: i.dec, scale: scale, projFrom: PROJ_DS.indexOf(i.ds) >= 0 ? PROJ_FROM : null, aria: iname(code) }) +
    cap(t("مؤشر <code>" + code + "</code>، " + from + "–" + R.y1 + "، صندوق النقد الدولي. النقط هي السنوات المنشورة فقط؛ الخط بيقف عند السنة الناقصة ويكمل بعدها.",
          "Indicator <code>" + code + "</code>, " + from + "–" + R.y1 + ", IMF. Dots are published years only; the line stops at a missing year and resumes after it.")) +
    ex("chart:series") + "</div>";

  var head = [t("السنة", "Year")].concat(sel.map(function (c) { return esc(cname(c)); }));
  var rows = [];
  for (var y = from; y <= R.y1; y++) {
    var r = [String(y) + (isProj(code, y) ? " *" : "") + (isBreak(code, code === "CPI_INFL" ? "EGY" : "EGY", y) ? "" : "")];
    sel.forEach(function (c) {
      var v = val(code, c, y);
      r.push(v === null ? { html: "—", cls: "miss" } : { html: fmt0(v, i.dec), cls: "num" });
    });
    rows.push(r);
  }
  h += '<div class="card"><h3>' + t("نفس الأرقام في جدول", "The same numbers in a table") + "</h3>" +
    tbl(head, rows) + ex("table:series");
  if (PROJ_DS.indexOf(i.ds) >= 0) h += note(t("السنوات المعلَّمة بـ* في هذه المجموعة (" + i.ds + ") هي إسقاطات من صندوق النقد ابتداءً من " + PROJ_FROM + "، ومكتوبة هنا كإسقاط ومش كرقم مقاس. قيم " + EST_FROM + " تقديرات للصندوق لسنة لم تُغلق بياناتها بعد.",
    "Years marked * in this dataset (" + i.ds + ") are IMF projections from " + PROJ_FROM + " onward, shown as projections and not as measurements. The " + EST_FROM + " value is an IMF staff estimate for a year whose data are not yet closed."));
  var missNotes = sel.map(function (c) {
    var cv = coverage(code, c);
    if (!cv.missing.length) return null;
    return "<li><b>" + esc(cname(c)) + "</b>: " + cv.missing.length + " " + t("سنة ناقصة بين " + cv.y0 + " و" + cv.y1 + " — ", "missing years between " + cv.y0 + " and " + cv.y1 + " — ") + cv.missing.join(", ") + "</li>";
  }).filter(Boolean);
  if (missNotes.length) h += note(t("سنوات بلا رقم منشور (لم تُملأ ولم تُقدَّر هنا):", "Years with no published number (not filled, not estimated here):") + '<ul class="plain">' + missNotes.join("") + "</ul>");
  var brk = sel.map(function (c) {
    var b = isBreak(code, c, R.y1) || null, list = [];
    BREAKS.forEach(function (x) { if (x.code === code && x.cty === c) list.push(x.year); });
    if (!list.length) return null;
    return "<li><b>" + esc(cname(c)) + "</b>: " + list.join(", ") + " — " + t("سلسلة المؤشر اتغيرت سنة أساسها في السنة دي، فنسبة التغير المنشورة فيها مش تضخماً حقيقياً. السنة معروضة كما هي وبيتم استبعادها من الترتيب والوسيط.",
      "the index series was rebased in that year, so its published change is not real inflation. The year is shown as published and excluded from ranks and medians.") + "</li>";
  }).filter(Boolean);
  if (brk.length) h += note(t("سنين فيها كسر في السلسلة (سنة أساس جديدة):", "Years where the series breaks (new base year):") + '<ul class="plain">' + brk.join("") + "</ul>");
  h += '<div class="ctl-notes"><button type="button" class="dl" data-csv="series">' + t("تنزيل هذه السلسلة CSV", "Download this series CSV") + "</button></div></div>";
  return h;
}

/* ---------------- compare ---------------- */
function viewCompare() {
  var code = state.ind, i = IND[code];
  var rows = rankAt(code, 9999);
  if (!rows.length) return "<h2>" + t("مقارنة الدول", "Country comparison") + "</h2>" + note(t("لا توجد بيانات لهذا المؤشر.", "No data for this indicator."));
  var top = rows[0], bot = rows[rows.length - 1];
  var scale = isMoney(code) ? 1e9 : 1;
  var h = "<h2>" + t("مقارنة الدول", "Country comparison") + "</h2>" +
    '<p class="lede">' + t("نفس المؤشر في ثماني دول، كل دولة بآخر سنة عندها. سنة كل رقم مكتوبة جنبه، ومش كل الأعمدة من نفس السنة.",
      "The same indicator for eight countries, each at its own latest year. Every number carries its year, and the bars are not all from the same year.") + "</p>" + ex("screen:compare");
  h += '<div class="card"><div class="controls"><div class="ctl-h">' + t("اختيار المؤشر", "Indicator choice") + '</div>' +
    '<div class="ctl-row"><div class="fld"><label for="indSelC">' + t("المؤشر", "Indicator") + '</label><select id="indSelC">' +
    CODES.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") +
    "</select></div></div>" +
    '<div class="ctl-notes">' + ex("ctl:indicator") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(code) + " · " + esc(i.en) + " · " + esc(iunit(code)) + (scale > 1 ? " · " + esc(t("الأعمدة بالمليار دولار", "bars in billions of USD")) : "") + "</span></div>" +
    svgBars(rows.map(function (r) { return { label: cname(r.cty), v: r.v / scale, year: r.y, color: ctyColor(r.cty) }; }), { dec: scale > 1 ? 1 : i.dec, aria: iname(code) }) +
    cap(t("آخر سنة متاحة لكل دولة على حدة، مؤشر <code>" + code + "</code>. المحور بيبدأ من الصفر، والقيم السالبة بتترسم على الشمال.",
          "Each country's own latest available year, indicator <code>" + code + "</code>. The axis starts at zero, and negative values are drawn to the left.")) +
    ex("chart:compare") + "</div>";

  var trows = rows.map(function (r) {
    return ["<b>" + esc(cname(r.cty)) + "</b>", fmt0(r.v / scale, scale > 1 ? 2 : i.dec) + ' <span class="prov">' + esc(unitShort(code)) + "</span>",
      String(r.y) + (isProj(code, r.y) ? " *" : ""), String(coverage(code, r.cty).n),
      sgn((r.v - bot.v) / scale, scale > 1 ? 2 : i.dec), sgn((top.v - r.v) / scale, scale > 1 ? 2 : i.dec)];
  });
  h += '<div class="card"><h3>' + t("الأرقام والفرق", "The numbers and the gaps") + "</h3>" +
    tbl([t("الدولة", "Country"), t("القيمة", "Value"), t("السنة", "Year"), t("سنوات متاحة", "Years available"),
         t("الفرق عن الأقل", "Gap to lowest"), t("الفرق عن الأعلى", "Gap to highest")], trows) +
    cap(t("الفرق محسوب من القيم المعروضة في نفس الجدول. المؤشرات اللي رقمها أعلى أفضل والمؤشرات اللي رقمها أعلى أسوأ الاتنين معروضين بنفس الشكل، والاتجاه مكتوب في شرح كل مؤشر.",
          "Gaps are computed from the values shown in this table. Indicators where higher is better and where higher is worse are shown the same way; the direction is stated in each indicator's explanation.")) +
    ex("table:compare") + '<div class="ctl-notes"><button type="button" class="dl" data-csv="compare">' +
    t("تنزيل المقارنة CSV", "Download comparison CSV") + "</button></div></div>";
  return h;
}

/* ============================================================================
   Part 5: simulation — arithmetic projections, labelled as such
   ========================================================================== */
function simMode(code) { return /%/.test(IND[code].unit_en) ? "points" : "mul"; }
function rateLabel(code) { return simMode(code) === "points" ? t("نقطة مئوية في السنة", "percentage points per year") : t("% في السنة", "% per year"); }
function histRate(code, cty) {
  var c = chg(code, cty, 1990, PROJ_FROM - 1);
  if (!c.ok || c.n < 3) return null;
  if (simMode(code) === "points") return { r: c.d / c.n, c: c };
  return { r: c.cagr, c: c };
}
function project(code, cty, horizon, rate) {
  var L = lastMeasured(code, cty) || latest(code, cty);
  if (!L) return null;
  var base = L.v, t0 = L.y, out = [];
  for (var y = t0; y <= horizon; y++) {
    var v = simMode(code) === "points" ? base + rate * (y - t0) : base * Math.pow(1 + rate, y - t0);
    out.push([y, v]);
  }
  return { base: base, t0: t0, pts: out };
}
function viewSimulate() {
  var code = state.sim.ind, cty = state.sim.cty, horizon = state.sim.horizon;
  var i = IND[code], L = lastMeasured(code, cty) || latest(code, cty);
  var hr = histRate(code, cty);
  if (state.sim.rate === null || state.sim.rate === undefined) state.sim.rate = hr ? hr.r : 0;
  var rate = state.sim.rate;
  var rShown = simMode(code) === "points" ? rate : rate * 100;
  var h = "<h2>" + t("محاكاة", "Simulation") + "</h2>" +
    '<p class="lede">' + t("مش تنبؤ. ده حساب: آخر رقم مقاس، ومعدل تغيير تختاره أنت، والنتيجة معادلة ظاهرة — مش رقم منشور من صندوق النقد.",
      "Not a forecast. It is arithmetic: the latest measured value, a rate of change you choose, and the result is a visible formula — not a number the IMF published.") + "</p>" + ex("screen:simulate");
  if (!L) return h + note(t("لا توجد بيانات لهذا المؤشر في هذه الدولة.", "No data for this indicator in this country."));
  var pr = project(code, cty, horizon, rate);

  h += '<div class="card"><div class="controls">' +
    '<div class="ctl-h">' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    '<div class="ctl-row">' +
    '<div class="fld"><label for="simInd">' + t("المؤشر", "Indicator") + '</label><select id="simInd">' +
    CODES.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simCty">' + t("الدولة", "Country") + '</label><select id="simCty">' +
    CTC.map(function (c) { return '<option value="' + c + '"' + (c === cty ? " selected" : "") + ">" + esc(cname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simRate">' + t("المعدل السنوي", "Annual rate") + " (" + rateLabel(code) + ')</label><input id="simRate" type="number" step="0.01" value="' + rShown.toFixed(2) + '" style="width:120px"></div>' +
    '<div class="fld"><label for="simHz">' + t("لسنة", "Until") + '</label><select id="simHz">' +
    [2028, 2030, 2035, 2040, 2050].filter(function (y) { return y > L.y; }).map(function (y) { return '<option value="' + y + '"' + (y === horizon ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div>" +
    (hr ? '<div class="fld"><label>&nbsp;</label><button type="button" class="chip" id="simHist">' + t("استخدم المعدل التاريخي (" + (simMode(code) === "points" ? hr.r : hr.r * 100).toFixed(2) + ")", "Use the historical rate (" + (simMode(code) === "points" ? hr.r : hr.r * 100).toFixed(2) + ")") + "</button></div>" : "") +
    "</div>" +
    '<div class="ctl-notes">' + ex("ctl:indicator") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(code) + " · " + esc(i.en) + " · " + esc(iunit(code)) + " · " +
    esc(t("أساس الإسقاط: ", "projection base: ")) + nd(String(L.y)) + " " + yearTag(code, L.y) + "</span></div>";

  var y0 = Math.max(i.y0, L.y - 25);
  var scale = isMoney(code) ? 1e9 : 1;
  var hist = rangePts(code, cty, y0, L.y);
  var proj = pr.pts.filter(function (p) { return p[0] >= L.y; }).map(function (p) { return [p[0], p[1]]; });
  var lines = [
    { label: t("مقاس", "Measured") + " · " + cname(cty), color: COLORS[0], pts: hist },
    { label: t("إسقاط حسابي", "Arithmetic projection") + " · " + cname(cty), color: COLORS[2], pts: proj, dash: true }
  ];
  h += legend(lines) + svgLine(lines, { y0: y0, y1: horizon, dec: i.dec, scale: scale, aria: t("إسقاط", "Projection") }) +
    cap(t("الخط المتصل بيانات منشورة؛ المتقطع حساب من المعدل اللي في الخانة. سنة الأساس " + L.y + " هي آخر رقم مقاس قبل بداية الإسقاطات الرسمية.",
          "The solid line is published data; the dashed line is arithmetic from the rate in the box. The base year " + L.y + " is the last measured value before the official projection years begin.")) +
    ex("chart:sim") + "</div>";

  var end = pr.pts[pr.pts.length - 1];
  var formulaTxt = simMode(code) === "points"
    ? "value(t) = value(" + L.y + ") + r × (t − " + L.y + ")\nvalue(" + L.y + ") = " + fmt0(L.v, i.dec) + "   r = " + rShown.toFixed(2) + " points per year\nvalue(" + horizon + ") = " + fmt0(end[1], i.dec)
    : "value(t) = value(" + L.y + ") × (1 + r)^(t − " + L.y + ")\nvalue(" + L.y + ") = " + fmt0(L.v, i.dec) + "   r = " + rShown.toFixed(2) + "% per year\nvalue(" + horizon + ") = " + fmt0(end[1], i.dec);
  h += '<div class="card"><h3>' + t("المعادلة والافتراضات", "The formula and the assumptions") + "</h3>" +
    formula(formulaTxt) +
    '<ul class="assump">' +
    '<li><span class="k">' + t("نقطة البداية", "Starting point") + '</span><span class="val">' + fmt0(L.v, i.dec) + " " + esc(iunit(code)) + " · " + esc(code) + " · " + L.y + "</span></li>" +
    '<li><span class="k">' + t("المعدل المستخدم", "Rate used") + '</span><span class="val">' + rShown.toFixed(2) + " " + esc(rateLabel(code)) + "</span></li>" +
    '<li><span class="k">' + t("الأفق", "Horizon") + '</span><span class="val">' + horizon + " (" + (horizon - L.y) + " " + t("سنة", "years") + ")</span></li>" +
    '<li><span class="k">' + t("القيمة عند الأفق", "Value at the horizon") + '</span><span class="val">' + fmt0(end[1], i.dec) + " " + esc(iunit(code)) + "</span></li>" +
    '<li><span class="k">' + t("الفرق عن الأساس", "Change from the base") + '</span><span class="val">' + sgn(end[1] - L.v, i.dec) + "</span></li>" +
    "</ul>" +
    note(t("<b>افتراضات صريحة:</b> المعدل ثابت طول المدة، ومفيش أزمات أو حروب أو تغيير في تعريف المؤشر، ومفيش تفاعل بين المؤشرات. أي واحد من دول يتغير، الرقم يتغير. ده مش إسقاط من صندوق النقد ومش تنبؤ إحصائي.",
           "<b>Explicit assumptions:</b> the rate stays constant for the whole period; there are no crises, wars or changes in the indicator's definition; and the indicators do not interact. If any of those change, the number changes. This is not an IMF projection and not a statistical forecast."), "proj") +
    ex("method:formula") + "</div>";

  var trows = pr.pts.filter(function (p) { return (p[0] - L.y) % 5 === 0 || p[0] === L.y || p[0] === horizon; }).map(function (p) {
    var measured = val(code, cty, p[0]);
    return [String(p[0]), measured === null ? { html: "—", cls: "miss" } : { html: fmt0(measured, i.dec), cls: "num" },
      p[0] === L.y ? { html: "—", cls: "miss" } : { html: fmt0(p[1], i.dec), cls: "num" },
      p[0] === L.y ? "—" : sgn(p[1] - L.v, i.dec)];
  });
  h += '<div class="card"><h3>' + t("القيم سنة بخمس سنين", "Values every five years") + "</h3>" +
    tbl([t("السنة", "Year"), t("مقاس", "Measured"), t("إسقاط حسابي", "Arithmetic projection"), t("الفرق عن الأساس", "Change from base")], trows) +
    cap(t("عمود «مقاس» فيه رقم منشور فقط (ولو كانت السنة من سنوات إسقاط الصندوق تبقى إسقاط، مش قياس). عمود «إسقاط حسابي» حساب البرنامج.",
          "The “measured” column holds published numbers only (and where a year is one of the IMF's projection years, it is a projection, not a measurement). The “arithmetic projection” column is the app's own arithmetic.")) +
    '<div class="ctl-notes"><button type="button" class="dl" data-csv="sim">' + t("تنزيل الإسقاط CSV", "Download projection CSV") + "</button></div></div>";

  var target = state.sim.target;
  if (target === null || target === undefined) target = Math.round((simMode(code) === "points" ? L.v * 0.5 : L.v * 1.2) * 100) / 100;
  var need = simMode(code) === "points" ? (target - L.v) / (horizon - L.y)
    : (L.v > 0 && target > 0 ? Math.pow(target / L.v, 1 / (horizon - L.y)) - 1 : null);
  h += '<div class="card"><h3>' + t("بالعكس: إيه المعدل المطلوب للوصول لهدف؟", "In reverse: what rate reaches a target?") + "</h3>" +
    '<div class="controls"><div class="ctl-row"><div class="fld"><label for="simTarget">' +
    t("الهدف سنة " + horizon, "Target in " + horizon) + " (" + esc(iunit(code)) + ')</label><input id="simTarget" type="number" step="0.1" value="' + target + '" style="width:130px"></div></div></div>' +
    (need === null ? note(t("الهدف لازم يكون أكبر من صفر لهذا المؤشر.", "The target must be above zero for this indicator.")) :
      figs([[t("الهدف", "Target"), fmt0(target, i.dec), iunit(code), horizon + ""],
            [t("المعدل المطلوب", "Required rate"), fmt0(simMode(code) === "points" ? need : need * 100, 2), rateLabel(code), t("محسوب", "computed")],
            [t("المعدل الحالي في الخانة", "Rate in the box"), rShown.toFixed(2), rateLabel(code), t("اختيارك", "your choice")]]) +
      concl(t("لو الهدف " + fmt0(target, i.dec) + " " + iunit(code) + " سنة " + horizon + "، فالمعدل المطلوب " + fmt0(simMode(code) === "points" ? need : need * 100, 2) + " " + rateLabel(code) +
        "، مقابل " + rShown.toFixed(2) + " في الخانة. الرقم محسوب من نفس المعادلة بالعكس، ومش معناه إن المعدل ده ممكن أو مستدام — ده حساب رياضي فقط.",
        "If the target is " + fmt0(target, i.dec) + " " + iunit(code) + " in " + horizon + ", the required rate is " + fmt0(simMode(code) === "points" ? need : need * 100, 2) + " " + rateLabel(code) +
        ", against " + rShown.toFixed(2) + " in the box. The number comes from the same formula run backwards; it does not mean that rate is achievable or sustainable — it is arithmetic only.")));
  return h + debtSim() + simReserves() + simPerCapita() + simPrices();
}

/* ---------- the debt arithmetic block (specific to fiscal data) ---------- */
function debtSim() {
  var cty = state.debt.cty;
  var dL = lastMeasured("WEO_DEBT", cty) || latest("WEO_DEBT", cty);
  var bL = lastMeasured("FM_BAL", cty) || latest("FM_BAL", cty);
  if (!dL || !bL) return "";
  if (state.debt.deficit === null || state.debt.deficit === undefined) state.debt.deficit = Math.abs(bL.v);
  var gHist = chg("GDP_XDC", cty, Math.max(1990, bL.y - 10), bL.y);
  if (state.debt.growth === null || state.debt.growth === undefined) state.debt.growth = gHist.ok ? gHist.cagr * 100 : 10;
  var def = state.debt.deficit, g = state.debt.growth / 100, hz = state.debt.horizon;
  var d0 = dL.v, path = [], d = d0, y = dL.y;
  path.push([y, d]);
  while (y < hz) {
    d = d + def - (g / (1 + g)) * d;
    y += 1;
    path.push([y, d]);
  }
  var end = path[path.length - 1][1];
  var h = '<div class="card"><h3>' + t("مسار الدين: العجز مقابل النمو", "The debt path: deficit against growth") + "</h3>" +
    '<p class="lede">' + t("حساب خاص بالمالية العامة: نسبة الدين بتزيد بالعجز اللي تختاره، وبتقل لأن نمو الناتج الاسمي بيكبّر المقام. المعادلة والافتراضات تحت.",
      "A public-finance calculation: the debt ratio rises with the deficit you choose and falls because nominal GDP growth enlarges the denominator. The formula and assumptions are below.") + "</p>" + ex("sim:debt") +
    '<div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="dcCty">' + t("الدولة", "Country") + '</label><select id="dcCty">' +
    CTC.map(function (c) { return '<option value="' + c + '"' + (c === cty ? " selected" : "") + ">" + esc(cname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="dcDef">' + t("عجز الموازنة (% من الناتج، موجب = عجز)", "Budget deficit (% of GDP, positive = deficit)") + '</label><input id="dcDef" type="number" step="0.1" value="' + def.toFixed(1) + '" style="width:110px"></div>' +
    '<div class="fld"><label for="dcG">' + t("نمو الناتج الاسمي (% في السنة)", "Nominal GDP growth (% per year)") + '</label><input id="dcG" type="number" step="0.1" value="' + (g * 100).toFixed(1) + '" style="width:110px"></div>' +
    '<div class="fld"><label for="dcHz">' + t("لسنة", "Until") + '</label><select id="dcHz">' +
    [2028, 2030, 2035, 2040].filter(function (x) { return x > dL.y; }).map(function (x) { return '<option value="' + x + '"' + (x === hz ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>" +
    "</div>" + '<div class="ctl-notes">' + ex("ctl:indicator") + "</div></div>" +
    legend([{ label: t("مسار الدين كنسبة من الناتج", "Debt ratio path"), color: COLORS[1], pts: path }]) +
    svgLine([{ label: t("الدين", "Debt"), color: COLORS[1], pts: path }], { y0: dL.y, y1: hz, dec: 1, aria: t("مسار الدين", "Debt path") }) +
    formula("d(t) = d(t−1) + deficit − ( g / (1 + g) ) × d(t−1)\nd(" + dL.y + ") = " + fmt0(d0, 1) + "%   deficit = " + def.toFixed(1) + "%   g = " + (g * 100).toFixed(1) + "%\nd(" + hz + ") = " + fmt0(end, 1) + "%") +
    cap(t("نسبة الدين الابتدائية " + fmt0(d0, 1) + "% سنة " + dL.y + " (مؤشر <code>WEO_DEBT</code>)، والعجز " + def.toFixed(1) + "% (مؤشر <code>FM_BAL</code>، مأخوذ كقيمة مطلقة). النمو الاسمي " + (g * 100).toFixed(1) + "% محسوب من <code>GDP_XDC</code> في آخر 10 سنوات، وتقدر تغيّره.",
          "The starting debt ratio is " + fmt0(d0, 1) + "% in " + dL.y + " (indicator <code>WEO_DEBT</code>) and the deficit " + def.toFixed(1) + "% (indicator <code>FM_BAL</code>, taken as an absolute value). Nominal growth of " + (g * 100).toFixed(1) + "% is computed from <code>GDP_XDC</code> over the last ten years, and you can change it.")) +
    note(t("<b>افتراضات:</b> العجز ثابت كل سنة، ومفيش تعديلات مخزون-تدفق (stock-flow adjustments)، ومفيش أثر لتغير سعر الصرف على قيمة الدين بالعملة المحلية، والدين هنا إجمالي مش صافي. المعادلة تقريب معياري، مش هوية محاسبية كاملة.",
           "<b>Assumptions:</b> the deficit is the same every year; there are no stock-flow adjustments; the exchange rate does not revalue the debt in domestic currency; and the debt here is gross, not net. The equation is the standard approximation, not a full accounting identity."), "proj") +
    concl(t("بالمعدلات اللي فوق، نسبة الدين توصل " + fmt0(end, 1) + "% سنة " + hz + " بدل " + fmt0(d0, 1) + "% سنة " + dL.y + ". الاتجاه بيتحدد بالفرق بين العجز وأثر النمو، ومش بالعجز لوحده.",
      "At the rates above, the debt ratio reaches " + fmt0(end, 1) + "% in " + hz + " instead of " + fmt0(d0, 1) + "% in " + dL.y + ". The direction is set by the gap between the deficit and the growth effect, not by the deficit alone.")) +
    "</div>";
  return h;
}

/* ---------- three more simulations: reserves, output per person, prices ---------- */
function simHead(title, lede) {
  return "<h3>" + title + "</h3>" + '<p class="lede">' + lede + "</p>";
}
function simAssump(items) {
  return '<ul class="assump">' + items.map(function (x) {
    return '<li><span class="k">' + x[0] + '</span><span class="val">' + x[1] + "</span></li>";
  }).join("") + "</ul>";
}
/* reserves and import cover: measured history, arithmetic path, and the inflow a target cover needs */
function simReserves() {
  var y0 = null;
  years("RES", "EGY").forEach(function (y) {
    if (y >= PROJ_FROM) return;
    if (val("ITG_M", "EGY", y) !== null) y0 = y;
  });
  if (!y0) return "";
  var res0 = val("RES", "EGY", y0), imp0 = val("ITG_M", "EGY", y0);
  if (!res0 || !imp0) return "";
  var cabL = LM("BOP_CAB", "EGY");
  var gHist = chg("ITG_M", "EGY", Math.max(2000, y0 - 10), y0);
  if (state.res.cab === null || state.res.cab === undefined) state.res.cab = cabL ? cabL.v / 1e9 : -14;
  if (state.res.impG === null || state.res.impG === undefined) state.res.impG = gHist.ok ? gHist.cagr * 100 : 5;
  var cab = state.res.cab * 1e9, g = state.res.impG / 100, hz = state.res.hz;
  var rows = [], r = res0, m = imp0, y = y0, exhausted = null;
  rows.push({ y: y0, res: r, imp: m, cover: r / (m / 12), meas: true });
  while (y < hz) {
    var before = r;
    r = Math.max(0, r + cab);
    if (exhausted === null && before > 0 && r === 0) exhausted = y + 1;
    m = m * (1 + g); y += 1;
    rows.push({ y: y, res: r, imp: m, cover: r / (m / 12), meas: false });
  }
  var end = rows[rows.length - 1];
  var n = hz - y0;
  var needCab = (state.res.target * (m / 12) - res0) / n;
  var hist = [];
  years("RES", "EGY").forEach(function (yy2) {
    if (yy2 < 2010 || yy2 > y0) return;
    var im = val("ITG_M", "EGY", yy2);
    if (im) hist.push([yy2, val("RES", "EGY", yy2) / (im / 12)]);
  });
  var h = '<div class="card">' + simHead(t("الاحتياطي وتغطية الواردات: مسار حسابي", "Reserves and import cover: an arithmetic path"),
      t("آخر احتياطي مقاس، وتدفق خارجي تختاره كل سنة، وواردات بتنمو بمعدل تختاره. النتيجة تغطية بالشهور، والمعادلة والافتراضات تحت.",
        "The last measured reserve stock, an external flow you choose for each year, and imports growing at a rate you choose. The result is cover in months, with the formula and assumptions below.")) +
    '<div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="resCab">' + t("صافي التدفق الخارجي (مليار دولار في السنة)", "Net external flow (bn USD a year)") + '</label><input id="resCab" type="number" step="0.5" value="' + state.res.cab.toFixed(1) + '" style="width:120px"></div>' +
    '<div class="fld"><label for="resG">' + t("نمو الواردات (% في السنة)", "Import growth (% a year)") + '</label><input id="resG" type="number" step="0.5" value="' + state.res.impG.toFixed(1) + '" style="width:110px"></div>' +
    '<div class="fld"><label for="resHz">' + t("لسنة", "Until") + '</label><select id="resHz">' +
    [2028, 2030, 2035, 2040].filter(function (x) { return x > y0; }).map(function (x) { return '<option value="' + x + '"' + (x === hz ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>" +
    "</div></div>" +
    legend([{ label: t("مقاس", "Measured"), color: COLORS[1], pts: hist },
            { label: t("حساب", "Arithmetic"), color: COLORS[2], pts: rows.map(function (x) { return [x.y, x.cover]; }), dash: true }]) +
    svgLine([{ label: t("تغطية مقاسة", "Measured cover"), color: COLORS[1], pts: hist },
             { label: t("تغطية حسابية", "Arithmetic cover"), color: COLORS[2], pts: rows.map(function (x) { return [x.y, x.cover]; }), dash: true }],
      { y0: 2010, y1: hz, dec: 1, aria: t("تغطية الاحتياطي بالشهور", "Reserve cover in months") }) +
    formula("cover(t) = reserves(t) ÷ (imports(t) ÷ 12)\nreserves(t) = max(0, " + fmt0(res0 / 1e9, 2) + " bn + " + state.res.cab.toFixed(1) + " × (t − " + y0 + "))\nimports(t) = " + fmt0(imp0 / 1e9, 2) + " bn × (1 + " + (g * 100).toFixed(2) + "%)^(t − " + y0 + ")\ncover(" + hz + ") = " + fmt0(end.res / 1e9, 2) + " ÷ (" + fmt0(end.imp / 1e9, 2) + " ÷ 12) = " + fmt0(end.cover, 2) + " months") +
    simAssump([[t("نقطة البداية", "Starting point"), bn(res0) + " " + t("دولار", "USD") + " · RES · " + y0],
               [t("واردات سنة الأساس", "Base-year imports"), bn(imp0) + " · ITG_M · " + y0],
               [t("التغطية الحالية", "Current cover"), fmt0(res0 / (imp0 / 12), 2) + " " + t("شهر", "months")],
               [t("التدفق المستخدم", "Flow used"), state.res.cab.toFixed(1) + " " + t("مليار دولار في السنة", "bn USD a year")],
               [t("القيمة عند الأفق", "Value at the horizon"), fmt0(end.cover, 2) + " " + t("شهر", "months") + " · " + hz]]) +
    note(t("<b>افتراضات صريحة:</b> التدفق ثابت كل سنة، ونمو الواردات ثابت، ومفيش تدفقات تانية ولا إعادة تقييم للاحتياطي بالعملات، ومفيش سحب مفاجئ للودائع. الرقم حساب صريح، مش توقع.",
           "<b>Explicit assumptions:</b> the flow is the same every year, import growth is constant, there are no other flows, no currency revaluation of the reserves, and no sudden deposit withdrawals. The figure is open arithmetic, not a forecast."), "proj") +
    tbl([t("السنة", "Year"), t("الاحتياطي", "Reserves"), t("الواردات", "Imports"), t("التغطية بالشهور", "Cover in months"), t("مقاس ولا حساب", "Measured or arithmetic")],
      rows.filter(function (x) { return (x.y - y0) % 2 === 0 || x.y === hz; }).map(function (x) {
        var meas = val("RES", "EGY", x.y) !== null && val("ITG_M", "EGY", x.y) !== null && x.y <= y0;
        return [String(x.y), bn(x.res), bn(x.imp), fmt0(x.cover, 1), meas ? t("مقاس", "measured") : t("حساب", "arithmetic")];
      })) +
    '<div class="controls"><div class="ctl-row"><div class="fld"><label for="resTarget">' +
    t("هدف التغطية سنة " + hz + " (شهور)", "Target cover in " + hz + " (months)") + '</label><input id="resTarget" type="number" step="0.5" value="' + state.res.target + '" style="width:110px"></div></div></div>' +
    figs([[t("الهدف", "Target"), fmt0(state.res.target, 1), t("شهر", "months"), String(hz)],
          [t("التدفق المطلوب", "Flow required"), fmt0(needCab / 1e9, 1), t("مليار دولار في السنة", "bn USD a year"), t("محسوب", "computed")],
          [t("التدفق في الخانة", "Flow in the box"), state.res.cab.toFixed(1), t("مليار دولار في السنة", "bn USD a year"), t("اختيارك", "your choice")]]) +
    concl(t("بالتدفق " + state.res.cab.toFixed(1) + " مليار دولار في السنة ونمو واردات " + state.res.impG.toFixed(1) + "%، التغطية توصل " + fmt0(end.cover, 1) + " شهر سنة " + hz + " بدل " + fmt0(res0 / (imp0 / 12), 1) + " شهر سنة " + y0 + (exhausted ? "، ورصيد الاحتياطي بيخلص سنة " + exhausted + " (الحساب بيوقف عند صفر، مش عند رقم سالب)" : "") + ". لو الهدف " + fmt0(state.res.target, 1) + " شهر، التدفق المطلوب " + fmt0(needCab / 1e9, 1) + " مليار في السنة — وده حساب من نفس المعادلة بالعكس، مش حكم على إمكانية تحقيقه.",
      "At a flow of " + state.res.cab.toFixed(1) + " billion dollars a year and import growth of " + state.res.impG.toFixed(1) + "%, cover reaches " + fmt0(end.cover, 1) + " months in " + hz + " instead of " + fmt0(res0 / (imp0 / 12), 1) + " months in " + y0 + (exhausted ? ", and the reserve stock runs out in " + exhausted + " (the calculation stops at zero, not at a negative number)" : "") + ". For a target of " + fmt0(state.res.target, 1) + " months, the required flow is " + fmt0(needCab / 1e9, 1) + " billion a year, which is the same formula run backwards, not a judgement on whether it can be achieved.")) +
    "</div>";
  return h;
}
/* output per person: measured history, arithmetic path, and the rate a target needs */
function simPerCapita() {
  var L = LM("WEO_GDPPC", "EGY");
  if (!L) return "";
  var h10 = chg("WEO_GDPPC", "EGY", Math.max(1980, L.y - 10), L.y);
  if (state.pcap.rate === null || state.pcap.rate === undefined) state.pcap.rate = h10.ok ? h10.cagr * 100 : 2;
  if (state.pcap.target === null || state.pcap.target === undefined) state.pcap.target = Math.round(L.v * 2 / 50) * 50;
  var r = state.pcap.rate / 100, yr = state.pcap.year, y0 = L.y;
  var path = [], v = L.v, y = y0;
  path.push([y, v]);
  while (y < yr) { v = v * (1 + r); y += 1; path.push([y, v]); }
  var end = path[path.length - 1];
  var needRate = (Math.pow(state.pcap.target / L.v, 1 / Math.max(1, yr - y0)) - 1) * 100;
  var dbl = r > 0 ? Math.log(2) / Math.log(1 + r) : (r < 0 ? Math.log(0.5) / Math.log(1 + r) : null);
  var hist = rangePts("WEO_GDPPC", "EGY", Math.max(1980, y0 - 25), y0);
  return '<div class="card">' + simHead(t("نصيب الفرد: المسار والهدف", "Output per person: the path and the target"),
      t("آخر نصيب فرد مقاس بالدولار، ومعدل نمو تختاره، وسنة هدف. النتيجة مسار حسابي مع فصل المقاس عن الحساب.",
        "The last measured output per person in dollars, a growth rate you choose, and a target year. The result is an arithmetic path with measurement separated from arithmetic.")) +
    '<div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="pcRate">' + t("النمو السنوي (% في السنة)", "Annual growth (% a year)") + '</label><input id="pcRate" type="number" step="0.1" value="' + state.pcap.rate.toFixed(2) + '" style="width:110px"></div>' +
    '<div class="fld"><label for="pcYear">' + t("لسنة", "Until") + '</label><select id="pcYear">' +
    [2030, 2035, 2040, 2050].filter(function (x) { return x > y0; }).map(function (x) { return '<option value="' + x + '"' + (x === yr ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>" +
    "</div></div>" +
    legend([{ label: t("مقاس", "Measured"), color: COLORS[1], pts: hist },
            { label: t("حساب", "Arithmetic"), color: COLORS[2], pts: path, dash: true }]) +
    svgLine([{ label: t("مقاس", "Measured"), color: COLORS[1], pts: hist },
             { label: t("حساب", "Arithmetic"), color: COLORS[2], pts: path, dash: true }],
      { y0: Math.max(1980, y0 - 25), y1: yr, dec: 0, aria: t("نصيب الفرد", "Output per person") }) +
    formula("value(t) = value(" + y0 + ") × (1 + r)^(t − " + y0 + ")\nvalue(" + y0 + ") = " + fmt0(L.v, 0) + " USD   r = " + state.pcap.rate.toFixed(2) + "%\nvalue(" + yr + ") = " + fmt0(L.v, 0) + " × (1 + " + r.toFixed(4) + ")^" + (yr - y0) + " = " + fmt0(end[1], 0) + " USD") +
    simAssump([[t("نقطة البداية", "Starting point"), fmt0(L.v, 0) + " USD · " + y0 + " " + yearTag("WEO_GDPPC", y0)],
               [t("المعدل المستخدم", "Rate used"), state.pcap.rate.toFixed(2) + "% " + t("في السنة", "a year")],
               [t(r >= 0 ? "المضاعفة عند المعدل" : "التنصيف عند المعدل", r >= 0 ? "Doubling at that rate" : "Halving at that rate"), dbl ? fmt0(dbl, 1) + " " + t("سنة", "years") : "—"],
               [t("القيمة عند الأفق", "Value at the horizon"), fmt0(end[1], 0) + " USD · " + yr]]) +
    note(t("<b>افتراضات صريحة:</b> المعدل ثابت، وسعر الصرف والتضخم العالمي مش بيتحركوا بشكل مختلف عن المسار ده، ومفيش صدمات. الرقم حساب على معدل اختياري، ومش توقع من صندوق النقد.",
           "<b>Explicit assumptions:</b> the rate is constant, the exchange rate and world inflation do not move differently from that path, and there are no shocks. The figure is arithmetic on a chosen rate, not an IMF forecast."), "proj") +
    tbl([t("السنة", "Year"), t("مقاس", "Measured"), t("حساب", "Arithmetic"), t("الفرق عن الأساس", "Change from the base")],
      path.filter(function (x) { return (x[0] - y0) % 5 === 0 || x[0] === y0 || x[0] === yr; }).map(function (x) {
        var m = val("WEO_GDPPC", "EGY", x[0]);
        return [String(x[0]), (m === null || x[0] > y0) ? "—" : fmt0(m, 0), x[0] === y0 ? "—" : fmt0(x[1], 0), x[0] === y0 ? "—" : sgn(x[1] - L.v, 0)];
      })) +
    '<div class="controls"><div class="ctl-row"><div class="fld"><label for="pcTarget">' +
    t("الهدف سنة " + yr + " (دولار للفرد)", "Target in " + yr + " (USD per person)") + '</label><input id="pcTarget" type="number" step="50" value="' + Math.round(state.pcap.target) + '" style="width:130px"></div></div></div>' +
    figs([[t("الهدف", "Target"), fmt0(state.pcap.target, 0), "USD", String(yr)],
          [t("المعدل المطلوب", "Rate required"), fmt0(needRate, 2), "% " + t("في السنة", "a year"), t("محسوب", "computed")],
          [t("المعدل في الخانة", "Rate in the box"), state.pcap.rate.toFixed(2), "% " + t("في السنة", "a year"), t("اختيارك", "your choice")]]) +
    concl(t("بمعدل " + state.pcap.rate.toFixed(2) + "%، نصيب الفرد يوصل " + fmt0(end[1], 0) + " دولار سنة " + yr + "، و" + (r > 0 ? "بيتضاعف كل " : (r < 0 ? "بينزل للنص كل " : "ثابت")) + (dbl ? fmt0(dbl, 1) + " سنة" : "") + ". للوصول لهدف " + fmt0(state.pcap.target, 0) + " دولار سنة " + yr + "، المعدل المطلوب " + fmt0(needRate, 2) + "% في السنة.",
      "At " + state.pcap.rate.toFixed(2) + "% a year, output per person reaches " + fmt0(end[1], 0) + " dollars in " + yr + ", " + (r > 0 ? "doubling every " : (r < 0 ? "halving every " : "flat")) + (dbl ? fmt0(dbl, 1) + " years" : "") + ". To reach a target of " + fmt0(state.pcap.target, 0) + " dollars in " + yr + ", the required rate is " + fmt0(needRate, 2) + "% a year.")) +
    "</div>";
}
/* prices: the measured index, an arithmetic path, and the inflation a multiple needs */
function simPrices() {
  var L = LM("CPI_IX", "EGY");
  if (!L) return "";
  var w = winAvg("CPI_INFL", "EGY", L.y - 5, L.y);
  if (state.price.rate === null || state.price.rate === undefined) state.price.rate = w.avg !== null ? w.avg : 10;
  var r = state.price.rate / 100, yr = state.price.year, y0 = L.y;
  var path = [], v = L.v, y = y0;
  path.push([y, v]);
  while (y < yr) { v = v * (1 + r); y += 1; path.push([y, v]); }
  var end = path[path.length - 1];
  var yearsForMult = r > 0 ? Math.log(state.price.mult) / Math.log(1 + r) : null;
  var needRate = (Math.pow(state.price.mult, 1 / Math.max(1, yr - y0)) - 1) * 100;
  var hist = rangePts("CPI_IX", "EGY", Math.max(2010, y0 - 15), y0);
  return '<div class="card">' + simHead(t("الأسعار: كام مرة هتوصل وإمتى؟", "Prices: how many times higher, and when?"),
      t("مؤشر الأسعار المقاس، ومعدل تضخم تختاره، وسنة هدف. النتيجة مسار حسابي ورقم مضاعفة، مع فصل المقاس عن الحساب.",
        "The measured price index, an inflation rate you choose, and a target year. The result is an arithmetic path and a multiple, with measurement separated from arithmetic.")) +
    '<div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="prRate">' + t("التضخم السنوي (% في السنة)", "Annual inflation (% a year)") + '</label><input id="prRate" type="number" step="0.5" value="' + state.price.rate.toFixed(1) + '" style="width:110px"></div>' +
    '<div class="fld"><label for="prYear">' + t("لسنة", "Until") + '</label><select id="prYear">' +
    [2028, 2030, 2035, 2040].filter(function (x) { return x > y0; }).map(function (x) { return '<option value="' + x + '"' + (x === yr ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="prMult">' + t("المضاعفة المطلوبة", "Target multiple") + '</label><input id="prMult" type="number" step="0.5" value="' + state.price.mult + '" style="width:90px"></div>' +
    "</div></div>" +
    legend([{ label: t("مقاس", "Measured"), color: COLORS[1], pts: hist },
            { label: t("حساب", "Arithmetic"), color: COLORS[2], pts: path, dash: true }]) +
    svgLine([{ label: t("مقاس", "Measured"), color: COLORS[1], pts: hist },
             { label: t("حساب", "Arithmetic"), color: COLORS[2], pts: path, dash: true }],
      { y0: Math.max(2010, y0 - 15), y1: yr, dec: 0, aria: t("مؤشر الأسعار", "Price index") }) +
    formula("index(t) = index(" + y0 + ") × (1 + r)^(t − " + y0 + ")\nindex(" + y0 + ") = " + fmt0(L.v, 1) + "   r = " + state.price.rate.toFixed(1) + "%\nindex(" + yr + ") = " + fmt0(L.v, 1) + " × (1 + " + r.toFixed(4) + ")^" + (yr - y0) + " = " + fmt0(end[1], 1) + "   (" + fmt0(end[1] / L.v, 2) + "×)") +
    simAssump([[t("نقطة البداية", "Starting point"), fmt0(L.v, 1) + " · CPI_IX · " + y0],
               [t("المعدل المستخدم", "Rate used"), state.price.rate.toFixed(1) + "% " + t("في السنة", "a year") + " (" + t("متوسط آخر 5 سنوات ", "last five years' average ") + fmt0(w.avg, 1) + "%)"],
               [t("المضاعفة عند المعدل", "Multiple at that rate"), fmt0(end[1] / L.v, 2) + "×"],
               [t("سنين مضاعفة السلة", "Years for the basket to double"), yearsForMult ? fmt0(yearsForMult, 1) : "—"]]) +
    note(t("<b>افتراضات صريحة:</b> المعدل ثابت، والسلة ما بتتغيرش، ومفيش تغيير في سنة الأساس، ومفيش صدمات في سعر الصرف أو الدعم. الرقم حساب، ومش توقع من صندوق النقد.",
           "<b>Explicit assumptions:</b> the rate is constant, the basket does not change, there is no change of base year, and there are no exchange-rate or subsidy shocks. The figure is arithmetic, not an IMF forecast."), "proj") +
    tbl([t("السنة", "Year"), t("المؤشر المقاس", "Measured index"), t("المؤشر الحسابي", "Arithmetic index"), t("المضاعفة عن الأساس", "Multiple of the base")],
      path.filter(function (x) { return (x[0] - y0) % 5 === 0 || x[0] === y0 || x[0] === yr; }).map(function (x) {
        var m = val("CPI_IX", "EGY", x[0]);
        return [String(x[0]), (m === null || x[0] > y0) ? "—" : fmt0(m, 1), x[0] === y0 ? "—" : fmt0(x[1], 1), x[0] === y0 ? "—" : fmt0(x[1] / L.v, 2) + "×"];
      })) +
    figs([[t("المضاعفة المطلوبة", "Target multiple"), fmt0(state.price.mult, 1), "×", t("اختيارك", "your choice")],
          [t("السنين المطلوبة", "Years required"), yearsForMult ? fmt0(yearsForMult, 1) : "—", t("سنة", "years"), t("بالمعدل الحالي", "at the current rate")],
          [t("السنة", "Year"), yearsForMult ? String(Math.round(y0 + yearsForMult)) : "—", "", t("حسابياً", "arithmetically")],
          [t("التضخم المطلوب للوصول سنة " + yr, "Inflation needed to reach it by " + yr), fmt0(needRate, 1), "% " + t("في السنة", "a year"), t("محسوب", "computed")]]) +
    concl(t("بمعدل " + state.price.rate.toFixed(1) + "%, الأسعار توصل " + fmt0(end[1] / L.v, 2) + " ضعف مستوى " + y0 + " سنة " + yr + "، والسلة بتتضاعف كل " + (yearsForMult ? fmt0(yearsForMult, 1) : "—") + " سنة. لو المطلوب " + fmt0(state.price.mult, 1) + " ضعف سنة " + yr + "، التضخم المطلوب " + fmt0(needRate, 1) + "% في السنة.",
      "At " + state.price.rate.toFixed(1) + "%, prices reach " + fmt0(end[1] / L.v, 2) + " times their " + y0 + " level in " + yr + ", and the basket doubles every " + (yearsForMult ? fmt0(yearsForMult, 1) : "—") + " years. For " + fmt0(state.price.mult, 1) + " times by " + yr + ", the inflation needed is " + fmt0(needRate, 1) + "% a year.")) +
    "</div>";
}

/* ============================================================================
   Part 6: the numbered analyses
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) { o.n = ANA.length + 1; ANA.push(o); return o; }
function secName(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en); return ""; }

/*__ANALYSES__*/

function anaBody(a) {
  var r = a.run();
  var h = r.html || "";
  if (r.f) h += formula(r.f);
  if (r.as) h += cap("<b>" + t("الافتراض", "Assumption") + ":</b> " + r.as);
  if (r.cn) h += concl(r.cn);
  return h;
}
function anaExplain(a) {
  var e = a.ex;
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" +
      (e.where ? t(e.where[0], e.where[1]) : provInline(a.inds)) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function provInline(inds) {
  if (!inds || !inds.length) return "";
  return inds.map(function (c) {
    var L = latest(c, "EGY");
    return nd(c) + " (" + esc(iname(c)) + (L ? ", " + t("آخر سنة ", "latest ") + L.y : "") + ")";
  }).join(" · ") + " · " + esc(t(META.publisher_ar, META.publisher_en));
}
function anaCard(a) {
  var lbl = t("نسخ رابط التحليل ", "Copy link to analysis ");
  return '<section class="ana" id="a' + a.n + '" data-n="' + a.n + '" data-sec="' + a.sec + '">' +
    '<div class="ana-h"><span class="ana-n" aria-hidden="true">' + a.n + "</span>" +
    '<div class="ana-ht"><h4 class="ana-t">' + esc(t(a.t[0], a.t[1])) + "</h4>" +
    '<div class="ana-s">' + esc(t(a.s[0], a.s[1])) + "</div></div>" +
    '<button type="button" class="ana-link" data-copy="' + a.n + '" title="' + esc(lbl + a.n) + '" aria-label="' + esc(lbl + a.n) + '">' +
    t("رابط", "Link") + "</button></div>" +
    '<div class="ana-b">' + anaBody(a) + "</div>" + anaExplain(a) + "</section>";
}
function normQ(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim();
}
function viewAnalyses() {
  var h = "<h2>" + t("التحليلات المرقّمة", "Numbered analyses") + "</h2>" +
    '<p class="lede">' + t("كل تحليل بيحسب أرقامه من اللقطة المخزّنة، وبيعرض المعادلة والافتراض والخلاصة. مفيش استنتاج عن الأسباب.",
      "Each analysis computes its figures from the stored snapshot and shows the formula, the assumption and the conclusion. None of them infers causes.") + "</p>" + ex("screen:analyses");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld" style="flex:1 1 320px">' +
    '<label for="anaQ">' + t("ابحث في التحليلات", "Search the analyses") + '</label>' +
    '<input id="anaQ" type="search" value="' + esc(state.anaQ) + '" placeholder="' +
    esc(t("مثال: تضخم، دين، تحويلات، 12", "e.g. inflation, debt, remittances, 12")) + '" style="width:100%"></div></div>' +
    '<div class="ctl-notes">' + ex("ctl:export") + "</div></div>";
  h += '<div class="toc">';
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="toc-s"><div class="toc-h">' + esc(t(s.ar, s.en)) + " · " + list.length + "</div><div class=\"toc-l\">" +
      list.map(function (a) { return '<a href="#a' + a.n + '" data-goto="' + a.n + '"><span class="toc-n">' + a.n + "</span>" + esc(t(a.t[0], a.t[1])) + "</a>"; }).join("") +
      "</div></div>";
  });
  h += "</div></div>";
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="sec-h"><h3>' + esc(t(s.ar, s.en)) + "</h3><span><bdi>" + list.length + "</bdi> " + t("تحليل", "analyses") + "</span></div>";
    list.forEach(function (a) {
      a._q = normQ([a.n, a.t[0], a.t[1], a.s[0], a.s[1], (a.inds || []).join(" ")].join(" "));
      h += anaCard(a);
    });
  });
  return h;
}
function applyAnaFilter() {
  var q = normQ(state.anaQ);
  ANA.forEach(function (a) {
    var card = el("a" + a.n); if (!card) return;
    var show = !q || (a._q && a._q.indexOf(q) >= 0);
    card.style.display = show ? "" : "none";
  });
  document.querySelectorAll(".sec-h").forEach(function (sh) {
    var nx = sh.nextElementSibling, any = false;
    while (nx && nx.classList && nx.classList.contains("ana")) {
      if (nx.style.display !== "none") any = true;
      nx = nx.nextElementSibling;
    }
    sh.style.display = any ? "" : "none";
  });
}

/* ============================================================================
   Part 7: sources & method
   ========================================================================== */
function viewSources() {
  var vals = 0;
  CODES.forEach(function (c) { CTC.forEach(function (k) { vals += years(c, k).length; }); });
  var h = "<h2>" + t("المصادر والمنهج", "Sources and method") + "</h2>" +
    '<p class="lede">' + t("مين نشر البيانات، إزاي اتسحبت وبأي مفتاح، إيه الترخيص بالحرف، وأي حدود لازم تعرفها.",
      "Who published the data, how it was pulled and with which key, what the licence says word for word, and which limits to know.") + "</p>" + ex("screen:sources");
  h += '<div class="card"><h3>' + t("المصدر", "The source") + "</h3>" +
    '<ul class="assump">' +
    '<li><span class="k">' + t("الناشر", "Publisher") + '</span><span class="val">' + esc(t(META.publisher_ar, META.publisher_en)) + "</span></li>" +
    '<li><span class="k">' + t("البوابة", "Portal") + '</span><span class="val"><a href="' + esc(META.portal) + '" target="_blank" rel="noopener">' + esc(META.portal) + "</a></span></li>" +
    '<li><span class="k">' + t("الواجهة البرمجية", "API") + '</span><span class="val">' + esc(META.api) + "</span></li>" +
    '<li><span class="k">' + t("الترخيص كما ينص", "Licence as stated") + '</span><span class="val">' + esc(META.licence) + " · <a href=\"" + esc(META.licence_url) + '" target="_blank" rel="noopener">' + esc(t("النص الكامل", "full text")) + "</a></span></li>" +
    '<li><span class="k">' + t("تاريخ سحب اللقطة", "Snapshot downloaded") + '</span><span class="val">' + esc(META.retrieved_utc) + "</span></li>" +
    '<li><span class="k">' + t("حجم اللقطة", "Snapshot size") + '</span><span class="val">' + CODES.length + " " + t("مؤشراً · ", "indicators · ") + CTC.length + " " + t("دولة · ", "countries · ") + vals + " " + t("قيمة", "values") + "</span></li>" +
    "</ul>" + ex("method:source") + "</div>";

  /* the licence, word for word */
  h += '<div class="card"><h3>' + t("الترخيص بالحرف", "The licence, word for word") + "</h3>" +
    '<p class="tiny">' + t("النص التالي مقتبس من صفحة IMF Copyright and Usage (سارية من 11 أكتوبر 2024)، قسم «Special Terms for Statistical Data»:",
      "The text below is quoted from the IMF Copyright and Usage page (effective 11 October 2024), section “Special Terms for Statistical Data”:") + "</p>" +
    '<div class="formula" dir="ltr" style="text-align:left">Users may download, extract, copy, create derivative works, publish, distribute, and use Data obtained from IMF Sites subject to these conditions:\n' +
    '· Distributed or reproduced Data must appear accurately with attribution to the IMF as the source, e.g. “Source: International Monetary Fund, Database Name, &lt; &gt;.”\n' +
    '· Users shall not infringe upon the integrity of the Data and shall refrain from any act of alteration of the Data that intentionally affects its nature or accuracy. If material transformation occurs, it must be stated explicitly along with the required source citation.\n' +
    '· If IMF Data is sold by Users as a standalone product, sellers must inform purchasers that the Data is available free of charge from the IMF.\n' +
    '· The Data is provided to Users “as is” and without warranty of any kind…\n' +
    '· For any potential commercial reuse of IMF Data, email copyright@imf.org to request permission.</div>' +
    cap(t("الخلاصة العملية: نسبة العمل للصندوق مطلوبة، وأي تحويل للبيانات لازم يُذكر صراحةً، والاستخدام التجاري يحتاج إذناً من copyright@imf.org. الصندوق لا يستخدم رخصة Creative Commons لهذه البيانات. وشعار الصندوق علامة مسجلة ولا يُستخدم هنا.",
          "In practice: attribution to the IMF is required, any transformation of the data must be stated explicitly, and commercial reuse needs permission from copyright@imf.org. The IMF does not license this data under Creative Commons. The IMF seal is a registered mark and is not used here.")) +
    note(t("التحويلات التي أجراها هذا التطبيق: (1) تحويل كل قيمة إلى رقم عشري عادي كما وردت في الرد، (2) حساب نسب ومعدلات مشتقة (مثل نسبة العجز للدين، ومتوسطات، ووسيط الدول) وكلها مكتوبة بمعادلتها، (3) تحويل مبالغ الدولار إلى مليار/مليون للعرض فقط مع الاحتفاظ بالقيمة الكاملة في الملف. مفيش أي تعديل على قيمة منشورة.",
           "The transformations this app performs: (1) each value is kept as the plain decimal the response carried; (2) derived ratios and rates are computed (deficit-to-debt, averages, peer medians) and each carries its formula; (3) dollar amounts are shown in billions or millions for display only, with the full value kept in the file. No published value is altered.")) +
    ex("method:licence") + "</div>";

  /* datasets */
  var dsh = Object.keys(META.datasets).map(function (k) {
    var d = META.datasets[k];
    return '<div class="ind-row"><div><b>' + esc(d.id) + '</b><div class="prov">' + esc(d.citation || d.dataflow) + "</div></div>" +
      '<div class="prov">' + t("تاريخ النشر", "Published") + ": " + esc((d.publication_date || "—").slice(0, 10)) +
      "<br>" + t("آخر تحديث", "Updated") + ": " + esc((d.update_date || "—").slice(0, 10)) + "</div>" +
      '<div class="prov">' + esc(t("الموضوع", "Topic")) + ": " + esc(d.topic || "—") + "</div></div>";
  }).join("");
  h += '<div class="card"><h3>' + t("المجموعات المستخدمة وإصداراتها", "The datasets used and their versions") + "</h3>" +
    '<div class="ind-list">' + dsh + "</div>" +
    cap(t("كل مجموعة لها تاريخ نشر وتحديث من رد الواجهة البرمجية نفسه، محفوظ في اللقطة. ده اللي بيحدد «نسخة البيانات».",
          "Each dataset's publication and update dates come from the API response itself and are stored in the snapshot. That is what fixes the data version.")) + "</div>";

  /* indicators */
  var list = CODES.map(function (c) {
    var i = IND[c], cv = coverage(c, "EGY");
    return '<div class="ind-row"><div><b>' + esc(i.en) + '</b><div class="prov">' + nd(c) + " · " + esc(i.unit_en) +
      '</div><div class="prov">' + esc(i.ar) + "</div></div>" +
      '<div class="prov">' + esc(i.ds) + "<br>" + t("السنوات", "Years") + ": " + i.y0 + "–" + i.y1 +
      "<br>" + t("قيم لمصر", "Egypt values") + ": " + cv.n +
      "<br>" + t("سنوات ناقصة", "Missing years") + ": " + (cv.missing.length ? cv.missing.join(", ") : t("لا يوجد", "none")) + "</div>" +
      '<div class="prov">' + t("مفتاح السحب", "Request key") + ": <code>" + esc(i.api_key) + "</code><br>" +
      t("الأبعاد", "Dimensions") + ": " + esc(idims(c)) + "<br>" + t("بصمة الرد", "Response hash") + ": <code>" + esc(i.sha256) + "</code></div></div>";
  }).join("");
  h += '<div class="card"><h3>' + t("المؤشرات ومفاتيح سحبها", "The indicators and their request keys") + "</h3>" +
    '<div class="ind-list">' + list + "</div>" +
    cap(t("المفتاح مكتوب بالحرف كما أُرسل للواجهة البرمجية: كل نقطة تفصل بُعداً، والترتيب هو ترتيب الأبعاد في تعريف المجموعة. «الأبعاد» تقول أي فلتر استُخدم داخل البُعد (مثلاً كل السلع <code>_T</code> في مؤشر الأسعار، لا فئة سلعية واحدة).",
          "Each key is printed literally as it was sent to the API: dots separate dimensions, in the order the dataset defines them. “Dimensions” states the filter used inside a dimension (for example all items <code>_T</code> in the price index, not a single commodity group).")) + "</div>";

  /* how the data were downloaded */
  h += '<div class="card"><h3>' + t("إزاي اتسحبت البيانات", "How the data were downloaded") + "</h3>" +
    "<p>" + t("طلبات مباشرة لواجهة SDMX 2.1 عند صندوق النقد، طلب واحد لكل مؤشر يغطي الدول الثمانية، بفلتر أبعاد صريح ومفتاح ثابت. الرد الخام لكل مؤشر محفوظ في مجلد <code>data/raw</code> مع بصمة SHA-256.",
      "Direct requests to the IMF's SDMX 2.1 API, one request per indicator covering all eight countries, with an explicit dimension filter and a fixed key. Each raw response is kept in <code>data/raw</code> with a SHA-256 fingerprint.") + "</p>" +
    formula("GET " + API_BASE() + "/data/{agency},{dataflow}/{COUNTRY1+COUNTRY2+…}.{DIM2}.{DIM3}.{DIM4}.A") +
    cap(t("الشكل ده هو نفسه المستخدم في كل مؤشر؛ المفتاح الكامل لكل مؤشر في الجدول فوق، وتقدر تلصقه في المتصفح مباشرة.",
          "This is the pattern used for every indicator; each indicator's full key is in the table above, and you can paste it into a browser directly.")) +
    note(t("لو الواجهة البرمجية وقعت وقت السحب، البديل هو ملفات التنزيل الرسمية من بوابة صندوق النقد لنفس المجموعة ونفس الأبعاد — ولسه ما احتجناش البديل ده: كل الطلبات نجحت في " + META.retrieved_utc.slice(0, 10) + ".",
           "If the API had been down at pull time, the fallback was the IMF's own official download files for the same dataset and dimensions — and it was not needed: every request succeeded on " + META.retrieved_utc.slice(0, 10) + ".")) + "</div>";

  /* series breaks */
  if (BREAKS.length) {
    h += '<div class="card"><h3>' + t("كسور في السلاسل", "Breaks in the series") + "</h3>" +
      tbl([t("المؤشر", "Indicator"), t("الدولة", "Country"), t("السنة", "Year"), t("الرقم القياسي قبل", "Index before"), t("الرقم القياسي بعد", "Index after"), t("النسبة", "Ratio")],
        BREAKS.map(function (b) {
          return [esc(iname(b.code)), esc(cname(b.cty)), String(b.year), fmt0(b.ix_from, 1), fmt0(b.ix_to, 1), fmt0(b.ratio, 2)];
        })) +
      cap(t("الرقم القياسي نزل من " + fmt0(BREAKS[0].ix_from, 1) + " إلى " + fmt0(BREAKS[0].ix_to, 1) + " في سنة واحدة، وده مش انخفاض أسعار: ده تغيير سنة الأساس. نسبة التغير المنشورة للسنة دي (−66.2%) هي أثر التغيير، فالتطبيق بيعرضها كما هي في الجدول، وبيستبعدها من الترتيب والوسيط والمقارنات.",
            "The index fell from " + fmt0(BREAKS[0].ix_from, 1) + " to " + fmt0(BREAKS[0].ix_to, 1) + " in one year, which is not a fall in prices: it is a change of base year. The published change for that year (−66.2%) is the artefact, so the app shows it as published in the table and excludes it from ranks, medians and comparisons.")) +
      ex("method:limits") + "</div>";
  }

  /* limits */
  h += '<div class="card"><h3>' + t("حدود لازم تعرفها", "Limits you should know") + "</h3>" +
    '<ul class="plain">' +
    "<li>" + t("<b>إسقاطات مختلطة بالمقاس:</b> مجموعتا WEO وFM فيهما سنوات إسقاط من " + PROJ_FROM + ". التطبيق بيفصلها بخط رأسي في الرسم، وبنجمة في الجدول، وبكلمة «إسقاط» في البطاقات. كل تحليل بيقول لو رقمه إسقاط.",
               "<b>Projections mixed with measurements:</b> the WEO and FM datasets contain projection years from " + PROJ_FROM + ". The app separates them with a vertical line on charts, an asterisk in tables and the word “projection” on cards. Every analysis states when a figure is a projection.") + "</li>" +
    "<li>" + t("<b>سنوات ناقصة:</b> مؤشر الاحتياطيات لمصر متاح من 1950، لكن مؤشر عرض النقد من 2004 فقط، ومؤشر تضخم CPI من 2011. الفراغات مذكورة بالاسم في كل شاشة، ومفيش أي ملء أو استيفاء.",
               "<b>Missing years:</b> Egypt's reserves series goes back to 1950, but broad money starts in 2004 and CPI inflation in 2011. The gaps are named on every screen, and nothing is filled or imputed.") + "</li>" +
    "<li>" + t("<b>تعريفات مختلفة:</b> البطالة تُعرَّف بشكل مختلف بين الدول، وميزان السلع في ميزان المدفوعات مش مطابق تماماً لفرق الصادرات والواردات الجمركي (FOB مقابل CIF). التحليلات بتذكر الفرق بدل ما تخفيه.",
               "<b>Differing definitions:</b> unemployment is defined differently across countries, and the BOP goods balance is not identical to the customs trade gap (FOB versus CIF). The analyses name the difference instead of hiding it.") + "</li>" +
    "<li>" + t("<b>عملات مختلفة:</b> عرض النقد والناتج بالعملة المحلية، والاحتياطيات والدين الخارجي بالدولار. مفيش تحويل عملات في التطبيق غير القسمة على الناتج الدولاري حين يُذكر ذلك صراحةً.",
               "<b>Different currencies:</b> broad money and GDP are in domestic currency, reserves and external flows in dollars. The app converts no currency except dividing by dollar GDP where it says so explicitly.") + "</li>" +
    "<li>" + t("<b>مفيش جمع لدول:</b> أي رقم «وسيط» أو «إجمالي» محسوب من قيم الدول المعروضة ومكتوب إنه محسوب، ومفيش جمع صفوف بتسمّي دولاً متعددة كأنها دولة واحدة.",
               "<b>No summing of countries:</b> any “median” or “total” is computed from the countries' own values and labelled as computed; no row naming several countries is added up as if it were one country.") + "</li>" +
    "<li>" + t("<b>مفيش سبب:</b> التطبيق بيوصف ويحسب، ومابيقولش إن حاجة سببت حاجة. ارتباط رقمين مش دليل سببية.",
               "<b>No causes:</b> the app describes and computes; it does not say one thing caused another. Two numbers moving together is not evidence of cause.") + "</li>" +
    "</ul>" + ex("method:limits") + "</div>";

  h += '<div class="card"><h3>' + t("تحقق بنفسك", "Check it yourself") + "</h3>" +
    "<p>" + t("أي رقم في التطبيق تقدر تتأكد منه في دقيقة: خد مفتاح المؤشر من الجدول فوق، حطه في رابط الواجهة البرمجية، دوّر على الدولة والسنة، وقارن. وفي مجلد المشروع سكربت <code>verify.py</code> بيعيد حساب 30 رقماً من الردود الخام ومن الواجهة مباشرة، وبيراجع صفحة البرنامج في متصفح حقيقي.",
      "Any number in the app can be checked in a minute: take the indicator's key from the table above, put it in the API link, find the country and year, and compare. The project folder also has <code>verify.py</code>, which recomputes 30 figures from the raw responses and from the live API, and checks the rendered page in a real browser.") + "</p>" +
    '<div class="ctl-notes"><button type="button" class="dl" data-csv="sources">' + t("تنزيل كل البيانات CSV", "Download all data as CSV") + "</button></div></div>";
  return h;
}
function API_BASE() { return META.api; }

/* ============================================================================
   Part 8: CSV builders, render, events, self-test
   ========================================================================== */
function csvRows(which) {
  var rows = [];
  if (which === "sources") {
    rows.push(["indicator_code", "indicator_ar", "indicator_en", "unit_ar", "unit_en", "dataset", "request_key", "country", "year", "value", "is_projection"]);
    CODES.forEach(function (c) {
      CTC.forEach(function (k) {
        years(c, k).forEach(function (y) { rows.push([c, IND[c].ar, IND[c].en, IND[c].unit_ar, IND[c].unit_en, IND[c].ds, IND[c].api_key, k, y, val(c, k, y), isProj(c, y) ? "projection" : (isEst(c, y) ? "estimate" : "measured")]); });
      });
    });
    return rows;
  }
  if (which === "coverage") {
    rows.push(["indicator_code", "indicator_en", "dataset", "first_year", "last_year", "years_with_value_egypt", "missing_years_egypt", "countries_with_data"]);
    CODES.forEach(function (c) {
      var cv = coverage(c, "EGY");
      rows.push([c, IND[c].en, IND[c].ds, cv.y0 === null ? "" : cv.y0, cv.y1 === null ? "" : cv.y1, cv.n, cv.missing.join(" "),
        CTC.filter(function (k) { return years(c, k).length > 0; }).join(" ")]);
    });
    return rows;
  }
  if (which === "series") {
    var sel = CTC.filter(function (c) { return state.sel[c]; });
    rows.push(["indicator_code", "year"].concat(sel));
    var i = IND[state.ind];
    for (var y = i.y0; y <= i.y1; y++) {
      var r = [state.ind, y];
      sel.forEach(function (c) { var v = val(state.ind, c, y); r.push(v === null ? "" : v); });
      rows.push(r);
    }
    return rows;
  }
  if (which === "compare") {
    rows.push(["indicator_code", "country", "year", "value", "unit", "years_available"]);
    rankAt(state.ind, 9999).forEach(function (r) { rows.push([state.ind, r.cty, r.y, r.v, IND[state.ind].unit_en, coverage(state.ind, r.cty).n]); });
    return rows;
  }
  if (which === "sim") {
    rows.push(["indicator_code", "country", "year", "measured", "arithmetic_projection", "kind"]);
    var code = state.sim.ind, cty = state.sim.cty;
    var L = lastMeasured(code, cty) || latest(code, cty);
    if (L) {
      var pr = project(code, cty, state.sim.horizon, state.sim.rate === null ? 0 : state.sim.rate);
      pr.pts.forEach(function (p) {
        var m = val(code, cty, p[0]);
        rows.push([code, cty, p[0], m === null ? "" : m, p[0] === L.y ? "" : p[1], p[0] === L.y ? "base (measured)" : "arithmetic projection"]);
      });
    }
    return rows;
  }
  return rows;
}
function view() {
  switch (state.screen) {
    case "series": return viewSeries();
    case "compare": return viewCompare();
    case "simulate": return viewSimulate();
    case "analyses": return viewAnalyses();
    case "sources": return viewSources();
    default: return viewOverview();
  }
}
var ERRORS = [];
window.addEventListener("error", function (e) { ERRORS.push(String(e.message || e.error || "error")); });

function render() {
  renderHead();
  renderTabs();
  var v = el("view");
  v.innerHTML = view();
  renderFoot();
  if (state.screen === "analyses") {
    applyAnaFilter();
    var q = el("anaQ");
    if (q) q.addEventListener("input", function () { state.anaQ = q.value; applyAnaFilter(); });
    if (state.jump) {
      var card = el("a" + state.jump);
      if (card) setTimeout(function () { card.scrollIntoView({ block: "start" }); }, 30);
      state.jump = null;
    }
  }
  setHash();
}

document.addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("[data-tab],[data-lang],[data-cty],[data-csv],[data-goto],[data-copy]") : null;
  if (!b) return;
  if (b.hasAttribute("data-tab")) { state.screen = b.getAttribute("data-tab"); render(); window.scrollTo(0, 0); return; }
  if (b.hasAttribute("data-lang")) { setLang(b.getAttribute("data-lang")); return; }
  if (b.hasAttribute("data-cty")) {
    var c = b.getAttribute("data-cty");
    if (c === "EGY") { state.sel.EGY = true; }
    else state.sel[c] = !state.sel[c];
    var any = CTC.some(function (k) { return k !== "EGY" && state.sel[k]; });
    if (!any) state.sel.EGY = true;
    render(); return;
  }
  if (b.hasAttribute("data-csv")) {
    var w = b.getAttribute("data-csv");
    csvDownload("imf-" + w + "-" + new Date().toISOString().slice(0, 10) + ".csv", csvRows(w));
    return;
  }
  if (b.hasAttribute("data-goto")) {
    var card2 = el("a" + b.getAttribute("data-goto"));
    if (card2) card2.scrollIntoView({ block: "start" });
    return;
  }
  if (b.hasAttribute("data-copy")) {
    var nn = b.getAttribute("data-copy");
    var url = location.href.split("#")[0] + "#a" + nn;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(t("تم نسخ الرابط", "Link copied")); }, function () { toast(url); });
    else toast(url);
    return;
  }
});
document.addEventListener("change", function (ev) {
  var x = ev.target;
  if (x.id === "indSel") { state.ind = x.value; state.from = undefined; render(); return; }
  if (x.id === "indSelC") { state.ind = x.value; render(); return; }
  if (x.id === "fromSel") { state.from = Number(x.value); render(); return; }
  if (x.id === "simInd") { state.sim.ind = x.value; state.sim.rate = null; state.sim.target = null; render(); return; }
  if (x.id === "simCty") { state.sim.cty = x.value; state.sim.rate = null; state.sim.target = null; render(); return; }
  if (x.id === "simHz") { state.sim.horizon = Number(x.value); state.sim.target = null; render(); return; }
  if (x.id === "simRate") { state.sim.rate = simMode(state.sim.ind) === "points" ? Number(x.value) : Number(x.value) / 100; render(); return; }
  if (x.id === "simTarget") { state.sim.target = Number(x.value); render(); return; }
  if (x.id === "dcCty") { state.debt.cty = x.value; state.debt.deficit = null; state.debt.growth = null; render(); return; }
  if (x.id === "dcDef") { state.debt.deficit = Number(x.value); render(); return; }
  if (x.id === "dcG") { state.debt.growth = Number(x.value); render(); return; }
  if (x.id === "dcHz") { state.debt.horizon = Number(x.value); render(); return; }
  if (x.id === "resCab") { state.res.cab = Number(x.value); render(); return; }
  if (x.id === "resG") { state.res.impG = Number(x.value); render(); return; }
  if (x.id === "resHz") { state.res.hz = Number(x.value); render(); return; }
  if (x.id === "resTarget") { state.res.target = Number(x.value); render(); return; }
  if (x.id === "pcRate") { state.pcap.rate = Number(x.value); render(); return; }
  if (x.id === "pcYear") { state.pcap.year = Number(x.value); render(); return; }
  if (x.id === "pcTarget") { state.pcap.target = Number(x.value); render(); return; }
  if (x.id === "prRate") { state.price.rate = Number(x.value); render(); return; }
  if (x.id === "prYear") { state.price.year = Number(x.value); render(); return; }
  if (x.id === "prMult") { state.price.mult = Number(x.value); render(); return; }
  if (x.hasAttribute("data-deflang")) { setDefLang(x.value); return; }
});
document.addEventListener("click", function (ev) {
  if (ev.target && ev.target.id === "simHist") {
    var hr = histRate(state.sim.ind, state.sim.cty);
    if (hr) { state.sim.rate = hr.r; render(); }
  }
});
window.addEventListener("hashchange", function () { readHash(); render(); });

/* ---------------- boot ---------------- */
function boot() {
  var m = /[?&]lang=(ar|en)/.exec(location.search);
  if (m) { LANG = m[1]; lsSet("imf.lang", LANG); }
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  if (dl) dl.addEventListener("change", function () { setDefLang(dl.value); });
  readHash();
  render();
  if (/[?&]selftest=1/.test(location.search)) selfTest();
}
function selfTest() {
  var rep = { errors: [], steps: 0, langs: {}, empty: [] };
  var tabIds = TABS.map(function (x) { return x.id; });
  ["ar", "en"].forEach(function (lg) {
    LANG = lg; render();
    var r = { screens: {}, analyses: 0, explanations: 0, charts: 0, tables: 0, figures: 0 };
    tabIds.forEach(function (id) {
      state.screen = id; render();
      var v = el("view");
      var txt = v.textContent || "";
      r.screens[id] = { chars: txt.length, charts: v.querySelectorAll("svg.chart").length, tables: v.querySelectorAll("table").length, expl: v.querySelectorAll("details.explain").length };
      r.charts += v.querySelectorAll("svg.chart").length;
      r.tables += v.querySelectorAll("table").length;
      r.figures += v.querySelectorAll(".figs .fig").length;
      if (txt.length < 400) rep.empty.push(lg + ":" + id);
      rep.steps++;
    });
    state.screen = "analyses"; render();
    ANA.forEach(function (a) {
      var card = el("a" + a.n);
      if (card && (card.textContent || "").length > 150) r.analyses++;
      if (!card) { rep.empty.push(lg + ":ana" + a.n + ":missing"); return; }
      if (!card.querySelector("details.explain")) rep.empty.push(lg + ":ana" + a.n + ":no-explain");
      if (!card.querySelector(".formula")) rep.empty.push(lg + ":ana" + a.n + ":no-formula");
      if (!card.querySelector(".concl")) rep.empty.push(lg + ":ana" + a.n + ":no-conclusion");
      var lk = card.querySelector("[data-copy]");
      if (lk) { lk.click(); rep.steps++; } else rep.empty.push(lg + ":ana" + a.n + ":no-link");
      var go = document.querySelector('[data-goto="' + a.n + '"]');
      if (go) { go.click(); rep.steps++; } else rep.empty.push(lg + ":ana" + a.n + ":no-toc");
    });
    r.explanations = document.querySelectorAll("details.explain").length;
    document.querySelectorAll("details.explain").forEach(function (x) { x.open = true; rep.steps++; });
    var q = el("anaQ"); if (q) { q.value = lg === "ar" ? "دين" : "debt"; q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }
    var q2 = el("anaQ"); if (q2) { q2.value = ""; q2.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }

    state.screen = "series"; render();
    var s = el("indSel"); if (s) { s.value = "WEO_DEBT"; s.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var fs = el("fromSel"); if (fs) { fs.value = fs.options[Math.min(1, fs.options.length - 1)].value; fs.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    ["TUR", "LBY", "EGY"].forEach(function (c) {
      var chip = document.querySelector('[data-cty="' + c + '"]');
      if (chip) { chip.click(); rep.steps++; }
    });
    state.screen = "compare"; render();
    var cs = el("indSelC"); if (cs) { cs.value = "BOP_CAB"; cs.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }

    state.screen = "simulate"; render();
    ["simInd", "simCty", "simHz"].forEach(function (id) {
      var x = el(id);
      if (x) { x.value = x.options[x.options.length - 1].value; x.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    });
    var rr = el("simRate");
    if (rr) { rr.value = "5"; rr.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var hb = el("simHist"); if (hb) { hb.click(); rep.steps++; }
    var tg = el("simTarget");
    if (tg) { tg.value = String(Number(tg.value) * 1.1); tg.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    ["dcCty", "dcHz"].forEach(function (id) {
      var x = el(id);
      if (x) { x.value = x.options[Math.min(1, x.options.length - 1)].value; x.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    });
    var dd = el("dcDef"); if (dd) { dd.value = "4.5"; dd.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var dg = el("dcG"); if (dg) { dg.value = "12"; dg.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }

    /* the three extra simulations: every number box and every select */
    ["resCab", "resG", "resTarget", "pcRate", "pcTarget", "prRate", "prMult"].forEach(function (id) {
      var x = el(id);
      if (!x) { rep.empty.push(lg + ":ctl:" + id); return; }
      var v0 = Number(x.value);
      x.value = String(Math.round((v0 * 1.05 + 0.5) * 100) / 100);
      x.dispatchEvent(new Event("change", { bubbles: true }));
      rep.steps++;
    });
    ["resHz", "pcYear", "prYear"].forEach(function (id) {
      var x = el(id);
      if (!x) { rep.empty.push(lg + ":ctl:" + id); return; }
      x.value = x.options[x.options.length - 1].value;
      x.dispatchEvent(new Event("change", { bubbles: true }));
      rep.steps++;
    });
    var simView = el("view");
    if (simView) {
      var fcount = simView.querySelectorAll(".formula").length;
      if (fcount < 4) rep.empty.push(lg + ":sim:formulas:" + fcount);
      if (simView.querySelectorAll(".concl").length < 4) rep.empty.push(lg + ":sim:conclusions");
      if (simView.querySelectorAll("svg.chart").length < 4) rep.empty.push(lg + ":sim:charts");
    }

    ["sources", "series", "compare", "sim", "coverage"].forEach(function (w) {
      var rows = csvRows(w);
      if (!rows || rows.length < 2) rep.empty.push(lg + ":csv:" + w);
      rep.steps++;
    });
    rep.langs[lg] = r;
  });
  rep.errors = ERRORS.slice();
  rep.counts = { analyses: ANA.length, sections: SECS.length, indicators: CODES.length, countries: CTC.length };
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = "SELFTEST " + JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
}
boot();
})();
