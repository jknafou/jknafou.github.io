/* Slide 11, core version (the 10-minute deck): the full slide's drawing and motions (slides/11-conclusion.js, validated
   and untouched, loaded just after this file), FOUR positions built from its steps (PLAN-10-minutes.md §4):
       6.1 = the full 11.1's act with this version's three rows ("pr", "ty", "ac": the full's `row` and `rank`, copied,
             the full plays them on "pr", "ac", "ad")                                                     about 5.8 s
       6.2 = the full 11.4 RE-BASED, a 2 s pause on its end frame ("reads only what the pipeline already logs" read, as
             the short 11s.3), then the full 11.5 as it is                                      10.18 + 2 + 5.76 s
       6.3 = the full 11.8 RE-BASED at the "fig" frame, then the full 11.9 RE-BASED (its act as it is; its look
             without the camera widening from strip to fig, which here is one motion est → fig at the position's
             start: tools/test_camera.mjs refuses a camera that zooms in then back out within one position)
                                                                                                  10.45 + 8.65 s
       6.4 = the full 11.11 RE-BASED                                                                           10.5 s
   The entry ("6") is the full's, through the caught maker (slide 5's picture, its tree in the full .py's header).

   RE-BASED, and nothing more. The full 11.4, 11.8 and 11.11 each start from a rest this deck never shows (11.3's case,
   11.7's bar, 11.10's panel): their enters are A.groups of [state, look, act], and only the first two know the step
   before. A re-based step is A.groups of its OWN state (what the core step before left shown), its OWN look (the camera
   from the core step before's frame -- home, est, fig -- to the step's frame; the focus from the core step before's
   look; what the core step before added, put away; the full step's `also`), then the full step's ACT: not copied but
   PLAYED FROM THE FULL ENTER ITSELF, as one leaf, from the moment its "act" layer starts (read off the enter's own
   schedule, A.groups' .nodes) to its end. So its durations, motions, cards and words are the full's by construction,
   not by a copy that could drift (the plan's first risk). At the leaf's first state (sought before it has begun) the
   full enter is set to that same moment: the full's state and look at their ends, the act at its start; the core step's
   own state and look, set after it in A.seq's order (not begun: latest first; begun: in order), then put the camera,
   the focus and every element the steps touch where this deck has them. While the act plays, the full enter sets its
   own look's end again at every frame (A.seq: begun tracks in order), so a re-based step's frame, focus and hidden
   elements must be the full step's own, or held after it: 6.3 plays the full 11.8's act at this deck's "fig" frame,
   held in parallel with it (actOf's `frame`); everything else coincides with the full's by construction. The elements of the dropped steps (the case,
   the films, the bar, the take-home panel) stay in the markup and are never shown: every state names all of them.
   The full 11.5 follows its re-based 11.4 unchanged, one leaf (its own state and look start exactly where the re-based
   step rests: frame est, focus [db-blk5, lane1], the same elements shown). The full 11.9 is re-based too (above): its
   state the full's, its look without the camera move (the caption cap-u0 hidden as the full does), its act as it is.
   Why a merge and not a drop: a full step skipped in the middle would show a camera cut and a flash of what it would
   have put away (the plan, §3). What a merged position's first half shows and its second half puts away as it starts
   (6.2: "reads only what the pipeline already logs" and pass 1's signals' link, after the 2 s pause; 6.3: the caption
   "hypothetical: a model right on every question", replaced by 11.9's) is the merge itself, as on the validated short
   11s.3; tools/test_vanish.mjs reports it.
   LOOPS: 6.2's is the full 11.5's (its signals flow, the gauge filling), the full 11.4's put at its start first (as the
   short 11s.3); 6.3 has none (the full 11.9 rests); 6.4's is the full 11.11's (the gauge breathes, the "?" rocks).
   GROUPS (A.groups), each position one tree:
       6.1  state → look [focus: everything dim, the panel opaque] → act: its overlay (shown → pops → its two rules drawn)
            → [row pr ‖ row ty ‖ row ac], a row: its words keyed → its runs and measures keyed → its ranks counting together
       6.2  [re-based 11.4: state → look [camera home → est ‖ focus [] → [db-blk5, lane1] ‖ the panel put away ‖ the DB's
            name hidden] → the full 11.4's act] → a pause, 2 s → the full 11.5
       6.3  [re-based 11.8: state → look [camera est → fig ‖ focus [] → [] ‖ the estimator and the RAG row put away] →
            the full 11.8's act] → [re-based 11.9: state → look [focus [] → [] ‖ the caption cap-u0 hidden] → the full
            11.9's act]
       6.4  state → look [camera fig → qa ‖ focus [] → the pipeline (QA_LOOK) ‖ the strip's overlay, the figure and the
            flying copies put away ‖ the heading fades out] → the full 11.11's act
   THE FULL MAKER'S HANDLES: it asks, when made, for the additional runs' row (cr-ad-w, cr-ad-r, its 11.1's act), which
   this drawing has not; it is handed an empty detached <g> for each (the ranks' with one empty <text>: a keyed empty
   text is a 0 s track), and its 11.1 is never played. JOURNEY (every element a step shows, set aside at the overview), NAMES (the parts A.focus dims) and
   QA_LOOK are the full's lists, copied: the full maker does not export them (as the short slide 4 copied its helpers).
   HOW THE FULL MAKER IS REACHED: as the short slides 2, 4, 5 and 11: the build loads the full slide's motion file just
   after this one; its Deck.slide call is caught here, and its maker called once for the entry and every step. */
(function () {
  "use strict";
  var ID = "11-conclusion", full = null, reg = Deck.slide;
  Deck.slide = function (id, make) {               /* the full slide's registration, caught once */
    if (id === ID && !full) { full = make; Deck.slide = reg; return; }
    reg(id, make);
  };
  reg(ID, function (A, q) {
    if (!full) throw new Error(ID + " (core): the full slide's motion file was not loaded after this one");
    /* the full maker's handles this drawing has not (the header): an empty detached group for each; the ranks' group
       holds one empty <text>, since its `row` keys the texts that are not ranks and A.type refuses an empty list */
    var SVG = "http://www.w3.org/2000/svg", SPARE = {};
    ["cr-ad-w", "cr-ad-r"].forEach(function (n) { SPARE[n] = document.createElementNS(SVG, "g"); });
    SPARE["cr-ad-r"].appendChild(document.createElementNS(SVG, "text"));
    var qf = function (n) { var e = q(n); if (!e && SPARE[n]) return SPARE[n]; return e; };
    qf.all = q.all; qf.svg = q.svg; qf.root = q.root;
    var m = full(A, qf), S = m.steps;
    if (S.length !== 11) throw new Error("slide 11 (core): the full slide has " + S.length + " steps, not 11");

    var F = JSON.parse(q("frames").getAttribute("data-frames")), RK = JSON.parse(q("frames").getAttribute("data-ranks"));
    var key = function (n) { return A.type(typeof n === "string" ? q(n) : n, { quick: true }); };
    var L = function (name, tr) { return { name: name, track: tr }; };
    var G = function (name, layers) { return { name: name, layers: layers.filter(Boolean) }; };
    var shown = function (n) { return A.reveal(typeof n === "string" ? q(n) : n, { dur: 0.01 }); };
    var all = function (root, sel) { return [].slice.call(root.querySelectorAll(sel)); };
    var tools = ["search", "read", "extract", "record", "submit"];
    var each = function (f) { return tools.map(f); };
    var INK = "#302E2E";

    /* ---- what the steps add (the full's JOURNEY, copied): set aside at the overview; at each step, what it shows ---- */
    var JOURNEY = ["any", "est-say", "lee", "concl", "nug-at", "gl-at", "gl-x", "ev", "lk", "ck", "g1", "a1", "estw", "est", "est-in", "pbg", "pbw",
                   "md", "md-big", "md-small", "ustrip", "mw", "u-say", "cap-u2", "unans", "fly8",
                   "th",                                                                 /* 11.10's */
                   "qa-head", "qa-me", "qq", "aq", "qa-note", "ball",                    /* 11.11's */
                   "g2", "g3", "g4", "gtb1", "gtb2", "a2", "a3", "a4", "ab"];   /* slide 5's other readings and answers: never */
    JOURNEY.forEach(function (k) { if (!q(k)) throw new Error("slide 11 (core): no element " + k); });
    function state(shownNames) {
      var O = {};
      shownNames.forEach(function (k) { var p = k.split("@"); O[p[0]] = p[1] == null ? "" : p[1]; });
      return { dur: 0, set: function (t) {
        if (t < 0) return;
        JOURNEY.forEach(function (k) { var e = q(k); e.style.opacity = k in O ? O[k] : "0"; });
      } };
    }
    /* ---- the parts A.focus dims and lights (the full's NAMES, copied: slide 5's picture) ---- */
    var NAMES = ["head", "q-card", "l-q", "qtype", "model", "tr"]
      .concat(each(function (k) { return "t-" + k; }), each(function (k) { return "call-" + k; }), each(function (k) { return "res-" + k; }))
      .concat(["l-type", "stub-search", "stub-read", "stub-extract", "bus", "bus5", "bus-dots", "l-every", "orch", "check", "gate",
               "rec", "l-ck", "l-rg", "l-rc", "l-cr", "l-sg", "l-gs", "l-ans", "ans", "db-blk5", "lane1", "lane2", "lane3", "lane4", "lvs"]);
    var P = NAMES.map(q);
    var ix = function (names) { return names === null ? null : names.map(function (k) { var i = NAMES.indexOf(k); if (i < 0) throw new Error("slide 11 (core): no part " + k); return i; }); };
    var QA_LOOK = NAMES.filter(function (k) { return ["head", "db-blk5", "lane1", "lane2", "lane3", "lane4", "lvs", "q-card", "ans"].indexOf(k) < 0; });
    var HEAD = q("head");
    var headAway = A.track(0.8, function (u) {         /* the slide's heading, out of the frame: gone (the full 11.11's) */
      var e = u >= 1 ? 1 : u <= 0 ? 0 : A.ease.io(u); HEAD.style.opacity = (0.3 * (1 - e)).toFixed(4); });

    /* ---- 6.1: a rank counts in its ordinals from where it starts, then takes its colour (the full 11.1's, copied) ---- */
    var ord = function (k) { var t = k % 100 >= 10 && k % 100 <= 20 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" })[k % 10] || "th"; return k + t; };
    function rank(nm) {
      var el = q(nm), r = RK[nm], to = r[0], from = r[1], col = r[2], E = A.ease.out;
      var n = Math.abs(to - from), dur = Math.min(1.2, 0.35 + 0.08 * Math.max(n, to));
      var count = A.track(dur, function (u) {
        el.textContent = u <= 0 ? "" : ord(Math.round(from + (to - from) * (u >= 1 ? 1 : E(u))));
        el.setAttribute("fill", INK);
      });
      var tint = col ? A.track(0.4, function (u) { el.setAttribute("fill", u > 0 ? col : INK); }) : null;
      return A.seq(count, tint);
    }
    function row(k) {                                 /* its words keyed; its runs and measures keyed, ranks counting */
      var right = q("cr-" + k + "-r"), texts = all(right, "text"), R = texts.filter(function (t) { return RK[t.getAttribute("data-a")]; });
      var words = texts.filter(function (t) { return R.indexOf(t) < 0; });
      if (!R.length) throw new Error("slide 11 (core): row " + k + " has no rank");
      return G(k, [L("its words", key("cr-" + k + "-w")),
                   L("what it ranks", A.type(words, { quick: true })),
                   L("its ranks", A.par.apply(null, R.map(function (t) { return rank(t.getAttribute("data-a")); })))]);
    }
    var seps = all(q("concl"), '[data-a^="cr-sep"]');
    if (seps.length !== 2) throw new Error("slide 11 (core): three rows have two rules, not " + seps.length);

    /* ---- a full step's ACT, played from the full enter itself (the header) ---- */
    function actOf(i, frame) {
      var E = S[i].enter, act = E.nodes.filter(function (r) { return r.name === "act" && r.parent === "0"; })[0];
      var look = E.nodes.filter(function (r) { return r.name === "look" && r.parent === "0"; })[0];
      if (!act || !look || Math.abs(look.end - act.start) > 1e-6) throw new Error("slide 11 (core): the full 11." + (i + 1) + " is not [state, look, act]");
      var L0 = act.start;
      var leaf = { dur: E.dur - L0, set: function (t) { E.set(L0 + (t < 0 ? 0 : Math.min(t, E.dur - L0))); } };
      /* the full enter re-applies its own look's end at every frame (A.seq: begun tracks in order), its camera too; a
         step played at another frame than the full's holds this deck's frame, set after it */
      return frame ? A.par(leaf, A.zoom(q.svg, { from: F[frame], to: F[frame], dur: leaf.dur })) : leaf;
    }
    var fullStep = function (i) { return L("full 11." + (i + 1), S[i].enter); };

    /* ---- the core steps: each from the core step before's rest ---- */
    var putAway = function (names) { return names && names.length ? A.hide(names.map(q), { dur: 0.35 }) : null; };
    function look(prev, st) {
      var f0 = F[prev.frame], f1 = F[st.frame];
      var move = f0 === f1 ? null : A.zoom(q.svg, { from: f0, to: f1, dur: 0.8 });
      return { name: "look", group: [move, A.focus(P, { from: ix(prev.look), to: ix(st.look), dim: 0.3, dur: move ? 0.8 : 0.5 }),
                                     putAway(st.away), st.also ? st.also() : null].filter(Boolean) };
    }
    function based(name, prev, st) {                  /* state → look → act, the step's own */
      return { name: name, layers: [L("state", state(st.shown)), look(prev, st), { name: "act", layers: st.act }] };
    }
    var OVERVIEW = { frame: "home", look: null };
    var C1 = { frame: "home", look: [], shown: [],                                       /* 6.1 the conclusion */
      act: [L("its overlay", A.seq(shown("concl"), A.pop(q("cpn"), { dur: 0.45 }), A.draw(seps, { dur: 0.35 }))),
            ["pr", "ty", "ac"].map(row)] };
    var C2 = { frame: "est", look: ["db-blk5", "lane1"], shown: ["concl"], away: ["concl"],   /* 6.2 the estimator (full 11.4) */
      also: function () { return A.hide(q("db5-name"), { dur: 0.35 }); },                /* the DB, covered: its name too */
      act: [L("the full 11.4's act", actOf(3))] };
    /* 6.3: the full 11.8's act at the "fig" frame (the overlay and, under it, the column where 11.9's figure comes), not
       at its own "strip" frame (the overlay alone, 4% closer): one camera motion for the position, est → fig, where
       strip then fig would zoom in and back out (tools/test_camera.mjs: "the camera reverses") */
    var C3 = { frame: "fig", look: [], shown: ["estw", "est", "any"], away: ["est", "any"],   /* 6.3 a perfect model (full 11.8) */
      act: [L("the full 11.8's act, the camera held at fig", actOf(7, "fig"))] };
    var C3b = { frame: "fig", look: [], shown: ["estw", "ustrip"],                            /* 6.3, on: no answer (full 11.9) */
      also: function () { return A.hide(q("cap-u0"), { dur: 0.35 }); },                 /* its caption gives way to 11.9's */
      act: [L("the full 11.9's act", actOf(8))] };
    var C4 = { frame: "qa", look: QA_LOOK, shown: ["estw", "ustrip", "unans", "fly8", "u-say", "cap-u2", "mw"],   /* 6.4 questions? (full 11.11) */
      away: ["estw", "unans", "fly8"], also: function () { return headAway; },
      act: [L("the full 11.11's act", actOf(10))] };
    /* the rest the full 11.5 starts from is the re-based 11.4's: the same frame, look and elements */
    var AFTER_5 = { frame: "est", look: [] };

    var PAUSE = 2;                                   /* s, on the full 11.4's end: "reads only what the pipeline already logs" read */
    var L4 = S[3].loop, L5 = S[4].loop, L11 = S[10].loop;
    if (!L4 || !L5 || S[8].loop || !L11) throw new Error("slide 11 (core): the full steps' loops are not the ones this file expects");
    var loop2 = { dur: L5.dur, set: function (t) { L5.set(t); if (t === 0) L4.set(0); } };

    var steps = [
      { enter: A.groups(based("6.1 (the full 11.1's act, three rows)", OVERVIEW, C1)), loop: null },
      { enter: A.groups({ name: "6.2 (full 11.4 re-based, a pause, 11.5)", layers: [
          based("full 11.4, re-based", C1, C2), L("a pause, " + PAUSE + " s", A.wait(PAUSE)), fullStep(4)] }), loop: loop2 },
      { enter: A.groups({ name: "6.3 (full 11.8 re-based, 11.9 re-based)", layers: [
          based("full 11.8, re-based", AFTER_5, C3), based("full 11.9, re-based", C3, C3b)] }), loop: null },
      { enter: A.groups(based("6.4 (full 11.11 re-based)", C3b, C4)), loop: L11 }
    ];
    /* each position as long as the full steps it plays, but for 11.9's look: 0.8 s with its camera move, 0.5 without */
    var want = [null, S[3].enter.dur + PAUSE + S[4].enter.dur, S[7].enter.dur + S[8].enter.dur - 0.8 + 0.5, S[10].enter.dur];
    steps.forEach(function (s, i) {
      if (want[i] != null && Math.abs(s.enter.dur - want[i]) > 1e-6) throw new Error("slide 11 (core): 6." + (i + 1) + " lasts " + s.enter.dur + ", not " + want[i]);
    });
    return { entry: m.entry, steps: steps };
  });
})();
