
/* ---------- helpers shared by every analysis file ---------- */
function LM(code, cty) { return lastMeasured(code, cty) || latest(code, cty); }
function P(code, y) { return nd(code) + (y ? " · " + y : ""); }
function stdEx(wa, we, aa, ae, ya, ye, inds) {
  return { what: [wa, we], ana: [aa, ae], why: [ya, ye], where: null, inds: inds };
}
function none(ar, en) { return { html: note(t(ar, en)) }; }
function listYears(arr) { return arr.join(", "); }
function yy(ar, en, obj) { return t(ar.replace("{y}", obj.y).replace("{v}", fmt0(obj.v, 2)), en.replace("{y}", obj.y).replace("{v}", fmt0(obj.v, 2))); }
function mk(ar, en) { return t(ar, en); }

/* ---------- arithmetic shared by the newer analyses ---------- */
/* population implied by the two GDP series: USD level ÷ USD per person */
function popOf(cty, y) {
  var g = val("WEO_GDP", cty, y), p = val("WEO_GDPPC", cty, y);
  return (g !== null && p !== null && p > 0) ? g / p : null;
}
function cagr(a, b, n) { return (a > 0 && b > 0 && n > 0) ? Math.pow(b / a, 1 / n) - 1 : null; }
function hhi(shares) { var s = 0; shares.forEach(function (x) { s += x * x; }); return s; }
function share(a, b) { return (b === null || b === undefined || b === 0 || a === null || a === undefined) ? null : (a / b) * 100; }
function olsSlope(pairs) {
  var n = pairs.length; if (n < 3) return null;
  var sx = 0, sy = 0, sxx = 0, sxy = 0;
  pairs.forEach(function (p) { sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; sxy += p[0] * p[1]; });
  var d = n * sxx - sx * sx;
  return d === 0 ? null : (n * sxy - sx * sy) / d;
}
/* measured years only: never let a projection pass as an observation */
function mYears(code, cty) { return years(code, cty).filter(function (y) { return y < PROJ_FROM; }); }
function winAvg(code, cty, y0, y1) {
  var a = [];
  years(code, cty).forEach(function (y) { if (y >= y0 && y <= y1 && y < PROJ_FROM) a.push(val(code, cty, y)); });
  return { avg: a.length ? mean(a) : null, n: a.length };
}
/* latest measured year in which both indicators have a value */
function lastPairYear(c1, c2, cty, yMax) {
  var ys = years(c1, cty), out = null;
  ys.forEach(function (y) {
    if (y >= PROJ_FROM) return;
    if (yMax !== undefined && y > yMax) return;
    if (val(c2, cty, y) !== null) out = y;
  });
  return out;
}
function bn(v) { return fmtMoney(v, false); }
