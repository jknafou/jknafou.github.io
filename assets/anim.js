/* The decks' animation bank, the part of it the resume's page plays. Copied, not rewritten, from the deck
 * library's template (presentations/library/deck/template/anim/anim.js at dotfiles 3d0f141, the engine of the EPFL
 * deck): the functions below are that file's own lines, the rest of it (flip boards, the camera, scenes, the
 * travelling ball) left out. Change a motion there first, then copy it again.
 * A.move was copied on 6 December 2026 from the same file at dotfiles d0533c8, for a figure whose parts change places.
 *
 * Every motion is a TRACK: { dur, set(t) }, where set(t) puts its elements in the state they have t seconds into
 * it, as a pure function of t (no clock, no memory). A figure is drawn AT REST in the page, so without this script,
 * or with reduced motion, it shows its final state; site.js drives t from the clock when a figure is scrolled to.
 *
 *   A.seq, A.par, A.at, A.wait, A.stagger   compose tracks
 *   A.reveal, A.dim, A.move, A.grow, A.draw, A.write, A.pop, A.count, A.type, A.fill, A.flow, A.pulse, A.pace, A.highlight
 */
(function (G) {
  "use strict";
  var A = {};
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  A.ease = {
    io: function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    out: function (x) { return 1 - Math.pow(1 - x, 3); },
    lin: function (x) { return x; }
  };
  /* a track from a function of u in [0, 1] */
  A.track = function (dur, fn) {
    return { dur: dur, set: function (t) {        /* within a rounding error of its end is its end: a seq's offsets add up inexactly */
      fn(dur > 0 ? (t / dur > 1 - 1e-9 ? 1 : clamp(t / dur)) : (t >= 0 ? 1 : 0)); } };
  };
  A.wait = function (s) { return A.track(s, function () {}); };
  function list(args) { return [].slice.call(args).filter(Boolean); }
  A.seq = function () {
    var ts = list(arguments), at = [], o = 0;
    ts.forEach(function (x) { at.push(o); o += x.dur; });
    return { dur: o, set: function (t) {
      for (var i = ts.length - 1; i >= 0; i--) if (at[i] > t) ts[i].set(t - at[i]);     /* not begun: their first state, latest first */
      for (var j = 0; j < ts.length; j++) if (at[j] <= t) ts[j].set(t - at[j]);       /* begun: in order */
    } };
  };
  A.par = function () {
    var ts = list(arguments), d = Math.max.apply(null, [0].concat(ts.map(function (x) { return x.dur; })));
    return { dur: d, set: function (t) { ts.forEach(function (x) { x.set(t); }); } };
  };
  A.at = function (s, tr) { return A.seq(A.wait(s), tr); };
  A.stagger = function (els, make, gap) {
    return A.par.apply(null, [].slice.call(els).map(function (el, i) { return A.at(i * (gap == null ? 0.15 : gap), make(el)); }));
  };
  function els(el) { return !el ? [] : el.length != null && !el.tagName ? [].slice.call(el) : [el]; }
  function need(el, what) { if (!el || (el.length === 0)) throw new Error("anim: " + what + " has no element (check the data-a name)"); }

  /* ---- reveal / hide ---- */
  A.reveal = function (el, o) {
    need(el, "reveal"); o = o || {};
    var dy = o.dy || 0, dx = o.dx || 0, E = o.ease || A.ease.out, L = els(el);
    return A.track(o.dur == null ? 0.6 : o.dur, function (u) {
      var e = E(u);
      L.forEach(function (n) {
        n.style.opacity = u >= 1 ? "" : String(e);
        n.style.translate = u >= 1 || (!dx && !dy) ? "" : ((1 - e) * dx).toFixed(3) + "px " + ((1 - e) * dy).toFixed(3) + "px";
      });
    });
  };
  /* ---- dim: set aside, still visible; u = 0 untouched, u = 1 exactly the muted level ---- */
  A.dim = function (el, o) {
    need(el, "dim"); o = o || {};
    var L = els(el), lo = o.to == null ? 0.28 : o.to, E = o.ease || A.ease.io;
    return A.track(o.dur == null ? 0.5 : o.dur, function (u) {
      var e = o.back ? 1 - E(u) : E(u);                 /* e: how far set aside */
      L.forEach(function (n) { n.style.opacity = e <= 0 ? "" : e >= 1 ? String(lo) : String(1 - (1 - lo) * e); });
    });
  };

  /* ---- move: a translation between two offsets from the drawn place; cleared wherever it is 0 ---- */
  A.move = function (el, o) {
    need(el, "move"); o = o || {};
    var L = els(el), a = o.from || [0, 0], b = o.to || [0, 0], E = o.ease || A.ease.io;
    return A.track(o.dur == null ? 0.8 : o.dur, function (u) {
      var e = E(u), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e;
      if (u >= 1) { x = b[0]; y = b[1]; } else if (u <= 0) { x = a[0]; y = a[1]; }
      L.forEach(function (n) { n.style.translate = (!x && !y) ? "" : x.toFixed(3) + "px " + y.toFixed(3) + "px"; });
    });
  };

  /* ---- grow: a bar's rect extends from its base (left, or bottom with dir "up") to its drawn size ---- */
  A.grow = function (el, o) {
    need(el, "grow"); o = o || {};
    var R = els(el).reduce(function (a, n) {
      if (n.tagName.toLowerCase() === "rect") return a.concat([n]);
      var bars = n.querySelectorAll("rect[data-bar]");
      return a.concat([].slice.call(bars.length ? bars : n.querySelectorAll("rect")));
    }, []);
    if (!R.length) throw new Error("anim.grow: no <rect> to grow");
    var up = o.dir === "up", f0 = o.from || 0, E = o.ease || A.ease.out;
    var G0 = R.map(function (r) { return { y: r.getAttribute("y"), w: r.getAttribute("width"), h: r.getAttribute("height") }; });
    return A.track(o.dur == null ? 0.7 : o.dur, function (u) {
      var k = f0 + (1 - f0) * E(u);
      R.forEach(function (r, i) {
        var g = G0[i];
        if (u >= 1) { r.setAttribute("width", g.w); r.setAttribute("height", g.h); if (g.y != null) r.setAttribute("y", g.y); r.style.opacity = ""; return; }
        if (up) {
          var H = parseFloat(g.h), Y = parseFloat(g.y || 0);
          r.setAttribute("height", (H * k).toFixed(2)); r.setAttribute("y", (Y + H * (1 - k)).toFixed(2));
        } else r.setAttribute("width", (parseFloat(g.w) * k).toFixed(2));
        r.style.opacity = k <= 0 ? "0" : "";            /* a zero bar's stroke would show as a hairline */
      });
    });
  };

  /* ---- draw: a stroked path appears from its start ---- */
  function paths(el) {
    return els(el).reduce(function (a, n) {
      return a.concat(n.tagName && /^(path|rect|circle|line|polyline)$/i.test(n.tagName) ? [n] : [].slice.call(n.querySelectorAll("path")));
    }, []);
  }
  function drawTo(p, L, e) {
    if (p.tagName.toLowerCase() === "path" && p.getAttribute("stroke-dasharray")) {   /* dashed: drawn along its points, dashes kept */
      if (p._d0 == null) {
        p._d0 = p.getAttribute("d"); p._pts = [];
        for (var i = 0, k = Math.max(8, Math.ceil(L / 3)); i <= k; i++) { var q = p.getPointAtLength(L * i / k); p._pts.push(q.x.toFixed(2) + "," + q.y.toFixed(2)); }
      }
      if (e >= 1) { p.setAttribute("d", p._d0); p.style.opacity = ""; return; }
      p.setAttribute("d", "M" + p._pts.slice(0, Math.max(1, Math.round(e * (p._pts.length - 1))) + 1).join("L"));
      p.style.opacity = e <= 0 ? "0" : "";
      return;
    }
    if (e >= 1) { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; p.style.opacity = ""; return; }
    p.style.strokeDasharray = L + " " + (L + 1);
    p.style.strokeDashoffset = String(L * (1 - e));
    p.style.opacity = e <= 0 ? "0" : "";
  }
  A.draw = function (el, o) {
    need(el, "draw"); o = o || {};
    var P = paths(el), Ls = P.map(function (p) { return p.getTotalLength(); }), E = o.ease || A.ease.io;
    return A.track(o.dur == null ? 0.8 : o.dur, function (u) { P.forEach(function (p, i) { drawTo(p, Ls[i], E(u)); }); });
  };

  /* ---- write: the strokes of a mark drawn one after another, as a hand writes them ---- */
  var NS_ = "http://www.w3.org/2000/svg", flapId = 0;
  function mk(tag, at, parent) {
    var e = document.createElementNS(NS_, tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  /* a letter written by hand (a <text data-hand>, the organisers' "R" or ";YES"): uncovered from its left as
     the pen goes, its width counted as its stroke's length; a clip made once, gone at rest */
  function handTo(t, e) {
    if (!t._hand) {
      var b = t.getBBox(), defs = t.ownerSVGElement.querySelector("defs") || t.ownerSVGElement.insertBefore(mk("defs", {}), t.ownerSVGElement.firstChild);
      var id = "hand" + (++flapId), cp = mk("clipPath", { id: id }, defs), pad = b.height * 0.1;
      t._hand = { id: id, x: b.x - pad, w: b.width + 2 * pad, r: mk("rect", { x: b.x - pad, y: b.y - pad, width: 0, height: b.height + 2 * pad }, cp) };
    }
    if (e >= 1) { t.removeAttribute("clip-path"); t.style.opacity = ""; return; }
    t.setAttribute("clip-path", "url(#" + t._hand.id + ")");
    t._hand.r.setAttribute("width", (t._hand.w * e).toFixed(2));
    t.style.opacity = e <= 0 ? "0" : "";
  }
  A.write = function (el, o) {
    need(el, "write"); o = o || {};
    var P = els(el).reduce(function (a, n) {          /* its strokes in order: lines, and letters written by hand */
      return a.concat(n.tagName.toLowerCase() === "text" && n.hasAttribute("data-hand") ? [n] : paths(n).concat(
        n.tagName.toLowerCase() === "g" ? [].slice.call(n.querySelectorAll("text[data-hand]")) : []));
    }, []);
    if (P.some(function (p) { return p.tagName.toLowerCase() === "text"; }) && P.length > 1) {   /* in the order they stand */
      P.sort(function (a, b) { return a === b ? 0 : a.compareDocumentPosition(b) & 4 ? -1 : 1; });
    }
    var isT = function (p) { return p.tagName.toLowerCase() === "text"; };
    var Ls = P.map(function (p) { return isT(p) ? p.getBBox().width : p.getTotalLength(); });
    var lift = o.lift == null ? 0.12 : o.lift, total = Ls.reduce(function (a, b) { return a + b; }, 0) || 1;
    var dur = o.dur == null ? 0.55 : o.dur, ink = dur - lift * (P.length - 1);
    var pen = function (x) { return x < 0.15 ? 0.5 * x * x / 0.15 : x < 0.75 ? 0.075 + (x - 0.15) * 1.25 : 0.825 + 0.175 * A.ease.out((x - 0.75) / 0.25); };
    var spans = [], at = 0;
    Ls.forEach(function (L) { var d = ink * L / total; spans.push([at, d]); at += d + lift; });
    return A.track(dur, function (u) {
      var t = u * dur;
      P.forEach(function (p, i) { var e = u >= 1 ? 1 : pen(clamp((t - spans[i][0]) / spans[i][1])); if (isT(p)) handTo(p, e); else drawTo(p, Ls[i], e); });
    });
  };

  /* ---- pop: a balloon -- scaled up from its centre, past its size, settling ---- */
  A.pop = function (el, o) {
    need(el, "pop"); o = o || {};
    var L = els(el);
    L.forEach(function (n) { n.style.transformBox = "fill-box"; n.style.transformOrigin = "center"; });
    var O = L.map(function (n) { var a = parseFloat(n.getAttribute("opacity")); return isNaN(a) ? 1 : a; });   /* a dimmed row stays dimmed */
    return A.track(o.dur == null ? 0.6 : o.dur, function (u) {
      var k = u >= 1 ? 1 : 1 - Math.cos(u * Math.PI * 2.5) * Math.exp(-4.2 * u);     /* 0 -> ~1.1 -> ~0.97 -> 1 */
      L.forEach(function (n) {
        n.style.scale = u >= 1 ? "" : Math.max(0, k).toFixed(4);
        n.style.opacity = u >= 1 ? "" : String(O[L.indexOf(n)] * clamp(u / 0.2));
      });
    });
  };

  function texts(el) {
    return els(el).reduce(function (a, n) { return a.concat(n.tagName.toLowerCase() === "text" ? [n] : [].slice.call(n.querySelectorAll("text"))); }, []);
  }
  /* ---- count: a number grows from 0 to its value; the words around it and its format stay ---- */
  A.count = function (el, o) {
    need(el, "count"); o = o || {};
    var T = texts(el), P = T.map(function (n) {                /* the first number, or the last with data-count="last" */
      var s0 = n._full != null ? n._full : (n._full = n.textContent), all = s0.match(/\d[\d,]*(\.\d+)?/g) || [], m = null, re = /\d[\d,]*(\.\d+)?/g, x;
      while ((x = re.exec(s0))) { m = x; if (n.getAttribute("data-count") !== "last") break; }
      if (!m || !all.length) return { s0: s0 };
      return { s0: s0, pre: s0.slice(0, m.index), post: s0.slice(m.index + m[0].length), v: parseFloat(m[0].replace(/,/g, "")),
               dec: m[1] ? m[1].length - 1 : 0, comma: m[0].indexOf(",") >= 0,
               one: n.getAttribute("data-one"), many: n.getAttribute("data-many") };
    });
    var fmt = function (p, x) {
      var s1 = x.toFixed(p.dec), post = p.post;
      if (p.comma) { var parts = s1.split("."); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); s1 = parts.join("."); }
      var noun = s1 === "1" ? p.one : p.many;          /* the noun after the number agrees with it on the way ("1 pass", "2 passes") */
      if (noun != null) post = post.replace(/^(\s*)\S+/, "$1" + noun);
      return p.pre + s1 + post;
    };
    var E = o.ease || A.ease.out;
    return A.track(o.dur == null ? 1.1 : o.dur, function (u) {
      var e = E(u);
      T.forEach(function (n, i) {
        var p = P[i];
        if (u >= 1 || p.v == null) { n.textContent = u <= 0 && p.v == null ? "" : p.s0; return; }
        n.textContent = u <= 0 ? "" : fmt(p, p.v * e);
      });
    });
  };

  /* ---- type: a keyboard -- a pure script of keystrokes per <text>, seeded by its own words ---- */
  var KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  function neighbour(ch, r) {
    var c = ch.toLowerCase();
    for (var i = 0; i < KEYS.length; i++) {
      var j = KEYS[i].indexOf(c);
      if (j < 0) continue;
      var opts = [KEYS[i][j - 1], KEYS[i][j + 1]].filter(Boolean), k = opts[Math.floor(r * opts.length) % opts.length];
      return ch === c ? k : k.toUpperCase();
    }
    return null;
  }
  function seeded(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  }
  /* [{t, s}]: the string shown from time t on; one typo at most per 30 characters, `typos` at most */
  function keystrokes(S, cps, budget) {
    var r = seeded(S), out = [{ t: 0, s: "" }], t = 0, made = 0, step = 1 / cps;
    var next = 6 + Math.floor(r() * 18);
    for (var i = 0; i < S.length; i++) {
      var ch = S[i];
      if (made < budget && i >= next && /[a-z]/i.test(ch) && i < S.length - 2) {
        var wrong = neighbour(ch, r());
        if (wrong) {
          var extra = r() < 0.5 && /[a-z]/i.test(S[i + 1]) ? 1 : 0;          /* sometimes one more key before it is noticed */
          t += step * (0.7 + 0.6 * r()); out.push({ t: t, s: S.slice(0, i) + wrong });
          if (extra) { t += step; out.push({ t: t, s: S.slice(0, i) + wrong + S[i + 1] }); }
          t += 0.22;                                                          /* noticed */
          for (var b = extra; b >= 0; b--) { t += 0.07; out.push({ t: t, s: S.slice(0, i) + (b ? wrong : "") }); }
          t += 0.08; made++; next = i + 30 + Math.floor(r() * 20);
        }
      }
      t += step * (ch === " " ? 1.5 : 0.6 + 0.8 * r());
      out.push({ t: t, s: S.slice(0, i + 1) });
    }
    return { dur: t, keys: out, made: made };
  }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  A.type = function (el, o) {
    need(el, "type"); o = o || {};
    var T = els(el).reduce(function (a, n) { return a.concat(n.tagName.toLowerCase() === "text" ? [n] : [].slice.call(n.querySelectorAll("text"))); }, []);
    var texts = T.map(function (n) { return n._full != null ? n._full : (n._full = n.textContent); }), total   /* the words as drawn, read once */ = texts.join("").length || 1;
    var cps = o.cps || Math.max(o.quick ? 48 : 22, total / (o.dur || (o.quick ? 1.2 : 3.2)));   /* a typist's pace, quicker for long text; cps: a set pace */
    var budget = o.quick ? 0 : o.typos == null ? 2 : o.typos, left = budget;
    var plans = texts.map(function (S) {
      var p = keystrokes(S, cps, Math.min(left, S.length >= 24 ? 1 : 0));
      left -= p.made; return p;
    });
    var at = [], d = 0;
    plans.forEach(function (p) { at.push(d); d += p.dur + 0.05; });
    var caret = '<tspan data-caret="" fill="#8C8682">|</tspan>', stay = o.caret === "stay";
    var fix = T.map(function (n) {                     /* an end- or middle-anchored line is typed from where it will start */
      var a = n.getAttribute("text-anchor");
      if (a !== "end" && a !== "middle") return null;
      var x = parseFloat(n.getAttribute("x")), w = n.getComputedTextLength ? n.getComputedTextLength() : 0;
      return { a: a, x: n.getAttribute("x"), left: (a === "end" ? x - w : x - w / 2).toFixed(2) };
    });
    var place = function (i, typing) {
      var f = fix[i], n = T[i];
      if (!f) return;
      n.setAttribute("text-anchor", typing ? "start" : f.a);
      n.setAttribute("x", typing ? f.left : f.x);
    };
    var tr = A.track(d, function (u) {
      var t = u * d;
      T.forEach(function (n, i) {
        if (u >= 1 && stay && i === T.length - 1) {                  /* the caret stays where it ended; left as it is when
                                                                        already there, so a blink running on it is not reset */
          place(i, true);
          if (!(n.querySelector("tspan[data-caret]") && n.textContent === texts[i] + "|")) n.innerHTML = esc(texts[i]) + caret;
          return;
        }
        if (u >= 1) { place(i, false); n.textContent = texts[i]; return; }
        place(i, true);
        var p = plans[i], lt = t - at[i];
        if (lt < 0 || u <= 0) { n.textContent = ""; return; }      /* not begun: empty, and no caret yet */
        var s = "";
        for (var k = 0; k < p.keys.length && p.keys[k].t <= lt; k++) s = p.keys[k].s;
        var typing = lt < p.dur + 0.05;
        n.innerHTML = esc(s) + (typing ? caret : "");
      });
    });
    tr.blink = function (period) {                   /* the caret left by caret: "stay", blinking: shown, then hidden, shown at rest */
      var P = period || 1.06, last = T[T.length - 1];
      return A.track(P, function (u) {
        var c = last.querySelector("tspan[data-caret]");
        if (c) c.style.opacity = u >= 0.5 && u < 1 ? "0" : "";
      });
    };
    tr.cue = function (word, after) {                /* the second `word` is fully typed (its first time after `after`), or null */
      var re = new RegExp("\\b" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g"), m;
      for (var i = 0; i < texts.length; i++) {
        re.lastIndex = 0;
        while ((m = re.exec(texts[i]))) {
          var e = m.index + word.length, want = texts[i].slice(0, e), K = plans[i].keys, c = null;
          for (var k = 0; k < K.length; k++) if (K[k].s.length >= e && K[k].s.slice(0, e) === want) { c = at[i] + K[k].t; break; }
          if (c != null && (after == null || c > after)) return c;
        }
      }
      return null;
    };
    return tr;
  };

  /* ---- fill: a gauge hunting up and down around its level before it sets; its number counts with it ---- */
  A.fill = function (bar, o) {
    need(bar, "fill"); o = o || {};
    var full = parseFloat(bar.getAttribute("data-full")), frac = parseFloat(bar.getAttribute("data-frac"));
    var w0 = bar._w0 != null ? bar._w0 : (bar._w0 = bar.getAttribute("width")), min = parseFloat(bar.getAttribute("height")) || 0;
    var val = o.value || null, v0 = val ? (val._full != null ? val._full : (val._full = val.textContent)) : null, top = parseFloat(v0);
    var dp = v0 ? (String(v0).split(".")[1] || "").replace(/\D.*/, "").length : 0;
    return A.track(o.dur == null ? 1.5 : o.dur, function (u) {
      if (u >= 1) { bar.setAttribute("width", w0); bar.style.opacity = ""; if (val) { val.textContent = v0; val.style.opacity = ""; } return; }
      if (val) val.style.opacity = u <= 0 ? "0" : "";                         /* the number belongs to the gauge's beat */
      var k = 1 - Math.cos(u * Math.PI * 3) * Math.pow(1 - u, 2.6);         /* up, down, up, down, set */
      var f = frac * k;
      if (k > 1 && f > 0.985) f = frac - (k - 1) * frac;                       /* near the top the swing goes down, never flat at the clamp */
      f = clamp(f);
      bar.setAttribute("width", Math.max(min, full * f).toFixed(2));
      bar.style.opacity = f <= 0.005 ? "0" : "";
      if (val && !isNaN(top)) val.textContent = Math.min(100, Math.max(0, frac > 0 ? top * f / frac : 0)).toFixed(dp);   /* as many decimals as it ends on */
    });
  };

  /* ---- flow: the flow arrow's shaft drawn, its head arriving at the end ---- */
  A.flow = function (el, o) {
    need(el, "flow"); o = o || {};
    var shaft = el.querySelector('[data-part="shaft"]'), head = el.querySelector('[data-part="head"]');
    if (!shaft) throw new Error("anim.flow: no [data-part=shaft] in " + (el.getAttribute("data-a") || "element"));
    var L = shaft.getTotalLength(), E = o.ease || A.ease.io, H = o.head == null ? 0.22 : o.head;
    return A.track(o.dur == null ? 0.9 : o.dur, function (u) {
      drawTo(shaft, L, E(clamp(u / (1 - H))));
      if (head) {
        head.style.opacity = u >= 1 - H ? "" : "0";                            /* lands as the pen reaches it, no ghost */
      }
    });
  };

  /* ---- pulse: an ink bead runs along a flow arrow's shaft (a rest loop's "this keeps flowing") ---- */
  var NS = "http://www.w3.org/2000/svg";
  A.pulse = function (el, o) {
    need(el, "pulse"); o = o || {};
    var shaft = el.querySelector('[data-part="shaft"]');
    var dot = el.querySelector('[data-part="pulse"]');
    if (!dot) {                                  /* made once, when the motion is defined: invisible at rest */
      dot = document.createElementNS(NS, "circle");
      dot.setAttribute("data-part", "pulse");
      var w = parseFloat(shaft.getAttribute("stroke-width")) || 3.5;
      dot.setAttribute("r", (w * 1.6).toFixed(2));
      dot.setAttribute("fill", o.fill || shaft.getAttribute("stroke") || "#302E2E");
      dot.setAttribute("opacity", "0");
      shaft.parentNode.insertBefore(dot, shaft.nextSibling);
    }
    var L = shaft.getTotalLength(), E = A.ease.io;
    return A.track(o.dur == null ? 1.2 : o.dur, function (u) {
      var p = shaft.getPointAtLength(L * E(u) * 0.97);
      dot.setAttribute("cx", p.x.toFixed(2)); dot.setAttribute("cy", p.y.toFixed(2));
      dot.setAttribute("opacity", (u <= 0 || u >= 1) ? "0" : String(Math.min(1, Math.min(u, 1 - u) * 8)));
    });
  };

  /* ---- pace: a track played k times faster ("passed through quickly"); the same motion, sped up ---- */
  A.pace = function (tr, k) {
    k = k || 2;
    var out = { dur: tr.dur / k, set: function (t) { tr.set(t * k); } };
    if (tr.cue) out.cue = function (w, after) { var c = tr.cue(w, after == null ? null : after * k); return c == null ? null : c / k; };
    return out;
  };


  /* data-hl="fit": a marker sized to the words drawn right after it, measured in the browser, once */
  function fitOne(r) {
    if (!r || r.getAttribute("data-hl") !== "fit" || r.getAttribute("data-fitted")) return;
    var t = r.nextElementSibling; if (!t || !t.getBBox) return;
    var b = t.getBBox(), px = b.height * 0.18, py = b.height * 0.04;
    r.setAttribute("x", (b.x - px).toFixed(2)); r.setAttribute("y", (b.y + py).toFixed(2));
    r.setAttribute("width", (b.width + 2 * px).toFixed(2)); r.setAttribute("height", (b.height - 2 * py).toFixed(2));
    r.setAttribute("rx", (b.height * 0.16).toFixed(2)); r.setAttribute("data-fitted", "1");
  }
  A.fit = function (root) { [].forEach.call(root.querySelectorAll('rect[data-hl="fit"]'), fitOne); };

  /* ---- highlight: a marker band swept in (a <rect data-hl> behind the words, drawn at full width) ---- */
  A.highlight = function (el, o) {
    need(el, "highlight"); o = o || {};
    var R = els(el).map(function (n) { return n.tagName.toLowerCase() === "rect" ? n : n.querySelector("rect[data-hl]"); });
    R.forEach(fitOne);
    var W = R.map(function (r) { return parseFloat(r.getAttribute("width")); }), E = o.ease || A.ease.io;
    return A.track(o.dur == null ? 0.5 : o.dur, function (u) {
      var e = o.out ? 1 - E(u) : E(u);
      R.forEach(function (r, i) {
        if (e >= 1) { r.style.opacity = ""; r.setAttribute("width", W[i]); return; }
        r.setAttribute("width", (W[i] * e).toFixed(2));
        r.style.opacity = e <= 0 ? "0" : "";
      });
    });
  };

  G.Anim = A;
})(window);
