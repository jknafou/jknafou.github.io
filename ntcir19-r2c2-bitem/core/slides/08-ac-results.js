/* Slide 8, core version (position 6 of the 10-minute deck): the full slide's drawing and motions
   (slides/08-ac-results.js, untouched), its first ten steps MERGED into five, the last two dropped: a core step is the
   full steps' enters played back to back, unchanged, as if -> had been pressed twice or three times (the author's rule,
   10 November 2026: "none of the animation must be worked, it is just a merging of multiple animation into one";
   PLAN-10-minutes.md §3, slide 5, 7 December 2026).
       6.1 = full 8.1 + 8.2 + 8.3   rests on every answer wrong at 0, HMR 1.0000          (6.0 + 5.0 + 1.4 s)
       6.2 = full 8.4 + 8.5         rests on ours, AC-2 0.4915, "below the 0.5000 ..."    (2.2 + hold 1.6 + 2.9 s;
                                    the hold on 8.4's rest, HMR 0.5000, asked 9 December 2026)
       6.3 = full 8.6               the scatter, the hypothetical runs; loop: the teams view (full 8.6's)
       6.4 = full 8.7 + 8.8         rests on accuracy flattened, "6th"; loop: the full 8.8's teams view
       6.5 = full 8.9 + 8.10        rests on accHMR flattened, "7th"; loop: the full 8.10's teams view (its pulses)
       6.6 = full 8.11              accuracy by question type, AC-2's share right and rank (its loop, the full's)
       6.7 = full 8.12              our 5 mistakes against everyone's, Hannibal marked (its loop, the full's)
                                    (6.6-6.7 dropped until 9 December 2026; the author: "In the core, we should go over
                                    the results graphs "our 5 mistakes" and "accuracy by types"")
   A merged step's loop is its last full step's (8.3 and 8.5 have none). Every core rest is the full slide's rest at
   the matching position, pixel for pixel, and every frame inside a merged step the full step's frame at the same
   offset (checked by a frame comparison of the two builds' live pages): to that end a seek here sets the tracks in
   the full chain's order, the dropped steps and loops included (below).
   GROUPS: a merged step is A.groups of the full steps' enters, each a leaf (their own trees are the full slide's,
   stated in its .py header and checked on the full deck).
   ZONES: the strip -> 6.1, the scatter -> 6.3.
   HOW THE FULL MAKER IS REACHED: as the short slides 2, 4, 5 and 11: the build loads the full slide's motion file just
   after this one; its Deck.slide call is caught here, and its maker called for the entry and every step. */
(function () {
  "use strict";
  var ID = "08-ac-results", full = null, reg = Deck.slide;
  Deck.slide = function (id, make) {               /* the full slide's registration, caught once */
    if (id === ID && !full) { full = make; Deck.slide = reg; return; }
    reg(id, make);
  };
  reg(ID, function (A, q) {
    if (!full) throw new Error(ID + " (core): the full slide's motion file was not loaded after this one");
    var m = full(A, q), S = m.steps;
    if (S.length !== 12) throw new Error("slide 8 (core): the full slide has " + S.length + " steps, not 12");

    /* THE ORDER IN WHICH A SEEK SETS THE TRACKS (short slide 4's rule, short slide 11's code). The full slide's chain
       is one A.seq of its step enters: a seek sets every step not yet begun to its first state (latest first), THEN
       every begun step in order, so the steps played last win. Nested in a merged step, the full steps not yet begun
       inside it would be set AFTER the earlier core steps, and their first states would win over them. So a merged
       step, sought inside itself, sets: its not-begun full steps (latest first), then every full step before it again
       at its end, in order, then its begun full steps in order: exactly the full chain's order, so each frame is the
       full slide's. Its schedule (.nodes, .measure, for tools/test_groups.mjs) is an A.groups tree over the same
       steps. */
    var ALL = S.map(function (x) { return x.enter; });
    var HOLD_MEAN = 1.6;   /* seconds on HMR 0.5000 (8.4's rest) before "ours" (8.5) */
    var leaf = function (i) { return { name: "full 8." + (i + 1), track: ALL[i] }; };
    /* THE FULL STEPS THE CORE DROPPED (8.11, 8.12) still count in the full chain's order. (a) Every seek on the full
       slide sets them to their first state (latest first) before anything else, since they are the latest and never
       begun: their first states put the camera and the focus where 8.6 leaves them and the two closing graphs at
       their entry's end. The merged 6.1 does it at its start: before every begun full step, as the full chain does
       (on a seek in 6.1 itself, after the later core steps' first states, none of which writes the camera, the focus
       or those graphs after 8.1 does). Only 6.1: written after 8.6's end, 8.11's first frame would be the camera's
       last writer at 6.2-6.5's rests, where on the full slide it is not. (b) At a rest the NEXT step is begun at 0
       (A.seq: a step whose start equals the time is set, last, at its t = 0), so the full rest 8.10 ends with 8.11's
       first frame: its camera writes 8.6's frame once more, exactly, where 8.6's own zoom lands a hair off it. The
       core has no step after 6.5: its merged step does the same at its end. Without (b) 6.5's rest differed from
       8.10's by a few anti-aliased pixels along the accHMR axis (a raster tile shifted under a pixel). */
    var dropped = function () { ALL[11].set(-1); ALL[10].set(-1); };
    /* hold: {k: seconds}, a still pause after the merged step's k-th full step (the author, 9 December 2026: "In the
       core, animation to go to 6.2 should pause more at the 0.5 mean": 6.2 holds on 8.4's rest, HMR 0.5000, before 8.5) */
    function merged(name, idx, first, next, hold) {  /* idx: the full steps, in order, consecutive */
      var lay = [];
      idx.forEach(function (i, n) { lay.push(leaf(i)); if (hold && hold[n]) lay.push({ name: "hold", track: A.wait(hold[n]) }); });
      var G = A.groups({ name: name, layers: lay }), M = lay.map(function (l) { return l.track; }), at = [], o = 0;
      M.forEach(function (x) { at.push(o); o += x.dur; });
      if (Math.abs(o - G.dur) > 1e-9) throw new Error("slide 8 (core): " + name + ": its schedule is not its play");
      return { dur: o, nodes: G.nodes, measure: G.measure, set: function (t) {
        var j;
        if (first) dropped();
        for (j = M.length - 1; j >= 0; j--) if (at[j] > t || t < 0) M[j].set(t - at[j]);
        if (t < 0) return;
        for (j = 0; j < idx[0]; j++) ALL[j].set(ALL[j].dur);
        for (j = 0; j < M.length; j++) if (at[j] <= t) M[j].set(t - at[j]);
        if (next != null && t >= o - 1e-9) ALL[next].set(0);
      } };
    }
    for (var k = 0; k < 5; k++) if (S[k].loop) throw new Error("slide 8 (core): the full 8." + (k + 1) + " has a loop this file does not expect");
    for (k = 5; k < 12; k++) if (!S[k].loop) throw new Error("slide 8 (core): the full 8." + (k + 1) + " has no loop");
    /* THE LOOPS AT A RESET (short slide 11's rule): a seek first puts every step's loop at its start, latest first
       (anim/steps.js, reset), so on the full slide the loops of 8.12, 8.11, 8.10, 8.9, 8.8, 8.7 and 8.6 are put at
       their start in that order before the step chain is set. The core deck holds only 8.10's, 8.8's and 8.6's: a
       merged step's loop puts the full loops the core dropped at their start too, at its own t = 0, in the full
       slide's order, then plays its last full step's. Its length is that loop's. */
    var L = S.map(function (x) { return x.loop; });
    var loopOf = function (play, before, after) {
      return { dur: play.dur, set: function (t) {
        if (t === 0) before.forEach(function (x) { x.set(0); });
        play.set(t);
        if (t === 0) after.forEach(function (x) { x.set(0); });
      } };
    };
    var steps = [
      { enter: merged("6.1 (full 8.1-8.3)", [0, 1, 2], true), loop: null },
      { enter: merged("6.2 (full 8.4-8.5)", [3, 4], false, null, { 0: HOLD_MEAN }), loop: null },
      S[5],
      { enter: merged("6.4 (full 8.7-8.8)", [6, 7]), loop: loopOf(L[7], [], [L[6]]) },
      { enter: merged("6.5 (full 8.9-8.10)", [8, 9], false, 10), loop: loopOf(L[9], [L[11], L[10]], [L[8]]) },
      /* 6.6 and 6.7, the full 8.11 and 8.12 as they are (the author, 9 December 2026: "In the core, we should go over
         the results graphs "our 5 mistakes" and "accuracy by types""): before, dropped from the tail */
      S[10],
      S[11]];
    return { entry: m.entry, steps: steps, zones: { 1: "strip", 3: "scatter" } };
  });
})();
