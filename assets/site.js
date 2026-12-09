// The landing page's behaviour, by the decks' Motion rules: a thing enters once, when it is reached, by layers
// (a frame pops, its words are keyed, a line is drawn by a pen, a number grows from 0), one layer after another,
// and then rests on a quiet idle. Nothing takes the scroll. Without this script every work is open and every
// figure is whole; with reduced motion nothing is hidden and nothing moves.
(function () {
  var root = document.documentElement, A = window.Anim;
  root.classList.add('js');
  var raf = window.requestAnimationFrame;
  var moving = !!(A && raf && 'IntersectionObserver' in window) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  if (moving) root.classList.add('rv');

  // --- the clock: a track is a pure function of its time (anim.js), played here from its first state to its last
  function play(tr, done) {
    var t0 = null;
    tr.set(0);
    raf(function f(now) {
      if (t0 === null) t0 = now;
      var t = (now - t0) / 1000;
      if (t >= tr.dur) { tr.set(tr.dur); if (done) done(); return; }
      tr.set(t); raf(f);
    });
  }

  // --- a title typed in HTML: every letter holds its place from the start, so nothing shifts as they appear,
  //     and the markup is put back as it was once the last one is in
  function typed(el, dur) {
    var html = el.innerHTML, spans = [], caret = document.createElement('span'), built = false, over = false;
    caret.className = 'tcaret'; caret.textContent = '|'; caret.setAttribute('aria-hidden', 'true');
    function build() {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.textContent.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; frag.appendChild(s); spans.push(s); });
        node.parentNode.replaceChild(frag, node);
      });
      el.setAttribute('aria-label', el.textContent);
      built = true;
    }
    return A.track(dur, function (u) {
      if (over) return;
      if (u >= 1) { el.innerHTML = html; el.removeAttribute('aria-label'); over = true; return; }
      if (!built) build();
      var k = u <= 0 ? 0 : Math.min(spans.length, Math.ceil(u * spans.length));
      spans.forEach(function (s, i) { s.classList.toggle('on', i < k); });
      if (u <= 0) { if (caret.parentNode) caret.parentNode.removeChild(caret); return; }
      var last = spans[k - 1];
      if (last && caret.previousSibling !== last) last.parentNode.insertBefore(caret, last.nextSibling);
    });
  }
  function pen(el, dur) {
    return A.track(dur, function (u) { el.style.transform = u >= 1 ? '' : 'scaleX(' + A.ease.io(u).toFixed(4) + ')'; });
  }

  // --- the hero, as the decks' title slide: the name typed, its rule drawn, the headline keyed, the rest shown;
  //     beside it the corner unit: the portrait pops, its ring is drawn, the handle is typed and its caret stays
  var hero = document.querySelector('.hero');
  if (moving && hero) {
    var q = function (s) { return hero.querySelector(s); };
    play(A.seq(typed(q('h1'), 0.7), pen(q('.pen'), 0.3), typed(q('.headline'), 0.6),
               A.par(A.reveal(q('.summary'), { dur: 0.4 }), A.at(0.1, A.reveal(q('.where'), { dur: 0.4 })), A.at(0.2, A.reveal(q('.links'), { dur: 0.4 })))),
         function () { fields(q('.headline')); });
  }

  // --- the fields: the headline is a prefix and a slot. Once the hero has rested, the slot's own words are erased
  //     and the fields come one at a time, keyed with the caret, held, erased faster than they were typed; after
  //     one round the headline's own words are typed back and it stops (a page that never rests reads as a banner;
  //     a click on the headline plays the round again). It waits while the pointer is on it or it is out of the
  //     window. Nothing moves: the headline's own words stay under the slot, unseen, and keep its box, and a field's
  //     letters hold their places from the start, as a typed title's do.
  var REST = 3.0, HOLD = 2.0, CPS = 28, BACK = 70;      // seconds at rest before the round, seconds a field is held, letters a second in and out
  function fields(head) {
    var slot0 = head && head.querySelector('.field'), list = [];
    try { list = JSON.parse(slot0.getAttribute('data-fields')) || []; } catch (err) { return; }
    if (!list.length) return;
    var html = head.innerHTML, own = slot0.textContent, running = false, inview = true, over = false;
    var caret = document.createElement('span');
    caret.className = 'tcaret'; caret.textContent = '|';
    new IntersectionObserver(function (es) { inview = es[es.length - 1].isIntersecting; }).observe(head);
    head.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') over = true; });
    head.addEventListener('pointerleave', function () { over = false; });
    function light(c) { $('.chip[data-c]').forEach(function (b) { b.classList.toggle('lit', !!c && b.dataset.c === c); }); }
    function round() {
      if (running) return;
      running = true;
      head.setAttribute('aria-label', head.textContent);      // one stable sentence for a screen reader, whatever the slot shows
      head.innerHTML = '<span class="hl-ghost" aria-hidden="true">' + html + '</span><span class="hl-live" aria-hidden="true">' + html + '</span>';
      head.classList.add('cyc');
      var slot = head.querySelector('.hl-live .field'), spans = [], now = null;
      function show(item, k) {
        if (now !== item) {
          now = item; slot.textContent = '';
          spans = item.t.split('').map(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; slot.appendChild(s); return s; });
          light(item.c);      // a field that is one of the competences lights its chip in the filter below
        }
        spans.forEach(function (s, i) { s.classList.toggle('on', i < k); });
        slot.insertBefore(caret, k ? spans[k - 1].nextSibling : slot.firstChild);
      }
      // a track acts while it runs, and at its end only if the slot still holds its words: a sequence sets every
      // track it has begun, in order, so one that is long over must leave the slot to the one that is playing
      function write(item) {
        var n = item.t.length;
        return A.track(n / CPS, function (u) { if (u > 0 && u < 1) show(item, Math.ceil(u * n)); else if (u >= 1 && now === item) show(item, n); });
      }
      function erase(item) {
        var n = item.t.length;
        return A.track(n / BACK, function (u) { if (u > 0 && u < 1) show(item, Math.floor((1 - u) * n)); else if (u >= 1 && now === item) show(item, 0); });
      }
      var rest = { t: own, c: '' }, back = { t: own, c: '' };
      var tr = A.seq.apply(null, [erase(rest), A.wait(0.25)].concat(
        list.map(function (item) { return A.seq(write(item), A.wait(HOLD), erase(item), A.wait(0.25)); }), [write(back), A.wait(0.5)]));
      var t = 0, prev = null;
      raf(function f(ts) {
        if (prev !== null && inview && !over && !document.hidden) { t += Math.min(0.1, (ts - prev) / 1000); tr.set(Math.min(t, tr.dur)); }
        prev = ts;
        if (t < tr.dur) return raf(f);
        head.classList.remove('cyc'); head.innerHTML = html; head.removeAttribute('aria-label'); light(''); running = false;
      });
    }
    head.addEventListener('click', round);
    setTimeout(round, REST * 1000);
  }
  function unit() {
    var u = document.querySelector('.unit');
    if (!u || u.classList.contains('go')) return;
    var handle = u.querySelector('[data-a="handle"]'), c = handle.querySelector('[data-caret]');
    if (c) handle.removeChild(c);                       // the caret is part of the still picture; the typing brings its own
    var tr = A.seq(A.pop(u.querySelector('[data-a="photo"]'), { dur: 0.5 }), A.draw(u.querySelector('[data-a="ring"]'), { dur: 0.5 }),
                   A.type(handle, { quick: true, cps: 14, caret: 'stay' }));
    tr.set(0); u.classList.add('go'); play(tr);
  }

  // --- a figure's score (figures.py): a sequence of layers, the steps of a layer starting together
  function step(node, fig) {
    if (node.seq) return A.seq.apply(null, node.seq.map(function (x) { return step(x, fig); }));
    if (node.par) return A.par.apply(null, node.par.map(function (x) { return step(x, fig); }));
    if (node.k === 'wait') return A.wait(node.dur);
    var els = [];
    [].concat(node.a).forEach(function (name) {
      els = els.concat($(name.slice(-1) === '*' ? '[data-a^="' + name.slice(0, -1) + '"]' : '[data-a="' + name + '"]', fig));
    });
    var d = node.dur, one = {
      pop: function (el) { return A.pop(el, { dur: d || 0.42 }); },
      flow: function (el) { return A.flow(el, { dur: d || 0.4 }); },
      draw: function (el) { return A.draw(el, { dur: d || 0.4 }); },
      hl: function (el) { return A.highlight(el, { dur: d || 0.4 }); },
      pulse: function (el) { return A.pulse(el, { dur: d || 0.6 }); },      // a bead along an arrow already drawn: the same way taken again
      write: function (el) { return A.write(el, { dur: d || 0.35 }); },
      reveal: function (el) { return A.reveal(el, { dur: d || 0.3 }); },
      // a part drawn where it ends, moved there from where it was: its offset is its own, `data-from="dx,dy"` in the
      // figure's units (figures.py), so one step of the score moves many parts, each from its own place
      move: function (el) { return A.move(el, { from: (el.getAttribute('data-from') || '0,0').split(',').map(Number), dur: d || 0.8 }); },
      grow: function (el) { return A.grow(el, { dur: d || 0.5 }); },
      fill: function (el) { return A.fill(el, { dur: d || 1.2 }); },
      count: function (el) { return A.count(el, { dur: d || 0.9 }); }
    }[node.k];
    if (node.k === 'key') return A.type(els, { quick: true });           // presented words: keyed fast, in reading order, never a typo
    return node.gap != null ? A.stagger(els, one, node.gap) : A.par.apply(null, els.map(one));
  }
  var LONGEST = 3.8;      // seconds: a figure longer than this is played faster, whole, never cut
  function arm(fig) {
    var score = JSON.parse(fig.getAttribute('data-score')), idle = JSON.parse(fig.getAttribute('data-idle'));
    var tr = A.seq.apply(null, score.map(function (layer) { return A.par.apply(null, layer.map(function (x) { return step(x, fig); })); }));
    var lp = fig.closest && fig.closest('.loop'), lim = parseFloat(fig.dataset.longest) || lp && parseFloat(lp.dataset.longest) || LONGEST;      // a looping stage's scene may tell more, a long one more still
    if (tr.dur > lim) tr = A.pace(tr, tr.dur / lim);
    // its idle retells it to a reader who missed the entry: an ink bead along each arrow in turn, then a rest
    var beads = [];
    idle.forEach(function (name) { beads.push(A.pulse(fig.querySelector('[data-a="' + name + '"]'), { dur: 0.7 }), A.wait(0.12)); });
    fig._idle = beads.length ? A.seq.apply(null, beads.concat([A.wait(2.4)])) : null;
    fig._entry = tr;
    tr.set(0);
    fig.classList.add('armed');
  }
  function rest(fig) {
    if (!fig._idle || fig._resting || !fig._inview || document.hidden) return;
    fig._resting = true;
    play(fig._idle, function () { fig._resting = false; rest(fig); });
  }
  // --- a work's own mark, beside its name: its entry is the mark's own (CSS in the SVG, held until `.go`), played
  //     once when its slide is reached. One thing moves at a time: the slide's figure waits for it to rest.
  function mark(mk) {
    if (mk._end) return;
    mk.classList.add('go');
    mk._end = performance.now() + parseFloat(mk.getAttribute('data-dur') || 0) * 1000;
  }
  function enter(fig) {
    if (fig._began) return rest(fig);
    fig._began = true;
    var work = fig.closest && fig.closest('.work'), mk = work && work.querySelector('.mk'), wait = 0;
    if (mk) { mark(mk); wait = Math.max(0, mk._end - performance.now()); }
    setTimeout(function () {
      var t0 = performance.now();
      play(fig._entry, function () { fig.setAttribute('data-played', ((performance.now() - t0) / 1000).toFixed(2)); rest(fig); });
    }, wait);
  }

  // --- a looping stage (figures.py Stage): its scenes in one frame, one shown at a time behind its tabs. It is the
  //     one exception to "a thing enters once" (CLAUDE.md: a looping stage loops only in view and rests on its
  //     still). With motion, while at least a fifth of it is in the window and the tab is seen, each scene plays its
  //     entry, holds, and crossfades into the next, from the first to the last and back to the first; a mouse moving on
  //     it or the focus in it holds a scene once drawn (never one half drawn, never for a pointer the page scrolled under), and a tab clicked shows its scene and ends the autoplay. Out of the window it
  //     goes back to the first scene at rest, which is the still. With reduced motion a tab shows its scene at once
  //     and nothing moves; without the script the scenes are stacked. A hidden scene is hidden by visibility and
  //     opacity, never display, so that it can be measured.
  // --- a scene's workspaces a reader can switch (figures.py toolkit): a chip `data-ws-go` shows its workspace, the
  //     arrow `data-ws-next` the one after the shown one, and the bar under a chip says which is shown. Only visibility
  //     changes, which the motion never touches (it moves opacity); the stage, on replaying the scene, clears it all.
  function wsShow(svg, k) {
    $('[data-ws]', svg).forEach(function (el) { el.style.visibility = el.getAttribute('data-ws') === String(k) ? 'visible' : 'hidden'; });
    $('[data-ws-on]', svg).forEach(function (el) { el.style.visibility = el.getAttribute('data-ws-on') === String(k) ? 'visible' : 'hidden'; });
    $('[data-ws-off]', svg).forEach(function (el) { el.style.visibility = 'hidden'; });
    svg.dataset.wsShown = String(k);
  }
  function wsReset(svg) {
    if (!svg || svg.dataset.wsShown == null) return;
    $('[data-ws], [data-ws-on], [data-ws-off]', svg).forEach(function (el) { el.style.visibility = ''; });
    delete svg.dataset.wsShown;
  }
  $('svg.fig').forEach(function (svg) {
    var n = $('[data-ws]', svg).length;
    if (!n) return;
    function act(k) {
      var lp = svg.closest('.loop');
      if (lp && lp._halt) lp._halt();
      wsShow(svg, (k + n) % n);
    }
    $('[data-ws-go], [data-ws-next]', svg).forEach(function (b) {
      var go = function () {
        var cur = svg.dataset.wsShown != null ? +svg.dataset.wsShown : n - 1;
        act(b.hasAttribute('data-ws-next') ? cur + 1 : +b.getAttribute('data-ws-go'));
      };
      b.addEventListener('click', go);
      b.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    });
  });
  var HOLD = 2.4, FADE = 0.4;      // seconds a scene is held once its entry has played, seconds it takes to fade out
  function loop(lp) {
    var tabs = $('[role="tab"]', lp), sc = $('.scene', lp), figs = sc.map(function (x) { return x.querySelector('svg.fig'); });
    var cur = 0, from = -1;
    lp.dataset.scene = '1';
    function show(i) {
      sc.forEach(function (x, k) { x.classList.toggle('on', k === i); });
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      cur = i; lp.dataset.scene = String(i + 1);
    }
    function unfade() { if (from > -1) { sc[from].classList.remove('out'); sc[from].style.opacity = ''; from = -1; } }
    // a scene whose parts name what they read (`data-meth`, figures.py): a method pointed at or focused lights its
    // links and what it reads; nothing else changes, and only colour and line weight move (site.css)
    function hot(svg, k) {
      svg.classList.toggle('has-hot', k != null);
      $('[data-meth], [data-mframe], [data-link], [data-read]', svg).forEach(function (el) {
        var v = ['data-meth', 'data-mframe', 'data-link', 'data-read'].map(function (a) { return el.getAttribute(a); }).filter(function (x) { return x != null; })[0];
        el.classList.toggle('hot', k != null && v === String(k));
      });
    }
    figs.forEach(function (svg) {
      $('[data-meth]', svg).forEach(function (h) {
        var k = h.getAttribute('data-meth'), on = function () { hot(svg, k); }, off = function () { hot(svg, null); };
        h.addEventListener('pointerenter', on); h.addEventListener('pointerleave', off);
        h.addEventListener('focus', on); h.addEventListener('blur', off);
      });
    });
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { if (lp._pick) lp._pick(i); else show(i); });
      t.addEventListener('keydown', function (ev) {      // the tabs pattern: the arrows move along the strip, Home and End to its ends
        var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[ev.key];
        if (j == null) return;
        ev.preventDefault(); j = (j + tabs.length) % tabs.length; tabs[j].focus(); tabs[j].click();
      });
    });
    // the motion, started once the figures are armed (each scene's `_entry`, as every figure's)
    lp._motion = function () {
      if (figs.some(function (f) { return !f || !f._entry; })) return;
      var auto = true, began = false, ticking = false, inview = false, over = false, focus = false, pick = 0, moved = -1e9, fresh = true;
      var phase = 'entry', t = 0, ft = 0, prev = null, wall = 0;
      var still = function (k) { figs[k]._entry.set(figs[k]._entry.dur); };
      function snap() {      // out of the window: the first scene at rest, which is the still
        began = false; pick++; unfade(); fresh = true;
        figs.forEach(function (f) { hot(f, null); });
        figs.forEach(function (f, k) { wsReset(f); still(k); });
        show(0); phase = 'hold'; t = 0;
      }
      function next() {
        var j = (cur + 1) % sc.length;
        unfade(); from = cur; ft = 0;
        wsReset(figs[j]); figs[j]._entry.set(0);
        show(j);
        sc[from].classList.add('out'); sc[from].style.opacity = '1';
        phase = 'entry'; t = 0; wall = performance.now();
      }
      function advance(dt) {
        t += dt;
        if (from > -1) {
          ft += dt;
          var u = Math.min(1, ft / FADE);
          sc[from].style.opacity = String(1 - A.ease.io(u));
          if (u >= 1) { var k = from; unfade(); still(k); }
        }
        var f = figs[cur];
        if (phase === 'entry') {
          if (t < f._entry.dur) return f._entry.set(t);
          f._entry.set(f._entry.dur);
          f.setAttribute('data-played', ((performance.now() - wall) / 1000).toFixed(2));
          phase = 'hold'; t = 0;
        } else {      // held; a scene of methods lights each one's links in turn while it is held
          var ms = $('[data-meth]', f), per = 1.1, hold = ms.length ? ms.length * per + 0.8 : HOLD;
          if (ms.length) { var k = Math.floor(t / per); hot(f, k < ms.length ? k : null); }
          if (t >= hold) { if (ms.length) hot(f, null); next(); }
        }
      }
      function tick(ts) {
        if (!began) { ticking = false; prev = null; lp.classList.remove('live'); return; }
        var raw = prev === null ? 0 : ts - prev, dt = Math.min(0.1, raw / 1000);
        prev = ts;
        var held = phase === 'hold' && from < 0 && (focus || over && ts - moved < 4000);      // a reader holds a drawn scene, never a half-drawn one
        var live = auto && inview && !held && !document.hidden;
        lp.classList.toggle('live', live);      // a running server pulses only while the stage plays (site.css)
        if (live) advance(dt);
        else if (phase === 'entry') wall += raw;      // a pause is not the entry's own time
        raf(tick);
      }
      function begin() {
        if (began || !auto) return;
        began = true; prev = null;
        if (fresh) { fresh = false; figs[0]._entry.set(0); phase = 'entry'; t = 0; }
        if (phase === 'entry' && t === 0) wall = performance.now();
        if (!ticking) { ticking = true; raf(tick); }
      }
      new IntersectionObserver(function (es) {
        var e = es[es.length - 1], r = e.isIntersecting ? e.intersectionRatio : 0;
        var fit = e.rootBounds ? Math.min(1, e.rootBounds.height / Math.max(1, e.boundingClientRect.height)) : 1;
        inview = r >= 0.2;
        if (!inview && (began || cur !== 0 || from > -1)) snap();
        else if (r >= 0.55 * fit) begin();
      }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.55, 0.7, 0.9] }).observe(lp);
      figs.forEach(function (f, k) { still(k); }); phase = 'hold';      // before it begins, the still
      // a mouse that moves over it holds the scene once drawn; a pointer the page merely scrolled under holds nothing
      lp.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { over = true; moved = performance.now(); } });
      lp.addEventListener('pointerleave', function () { over = false; });
      lp.addEventListener('focusin', function () { focus = true; });
      lp.addEventListener('focusout', function (e) { if (!lp.contains(e.relatedTarget)) focus = false; });
      // a workspace chosen in a scene (wsShow): that scene's entry finished at once, and no more autoplay
      lp._halt = function () {
        if (!auto && !began) return;
        auto = false; began = false; unfade(); lp.classList.remove('live'); pick++;
        figs[cur]._entry.set(figs[cur]._entry.dur);
      };
      // a tab clicked: its scene, its entry played once, and no more autoplay
      lp._pick = function (i) {
        auto = false; began = false; unfade(); lp.classList.remove('live');
        figs.forEach(function (g) { hot(g, null); });
        var tok = ++pick, f = figs[i], t0 = null;
        figs.forEach(function (g, k) { if (k !== i) still(k); });
        figs.forEach(wsReset); show(i); f._entry.set(0);
        raf(function go(ts) {
          if (tok !== pick) return;
          if (t0 === null) t0 = ts;
          var x = (ts - t0) / 1000;
          if (x >= f._entry.dur) return f._entry.set(f._entry.dur);
          f._entry.set(x); raf(go);
        });
      };
    };
  }
  $('.loop').forEach(loop);

  // --- numbers grow from 0 (the decks' rule), once, when first seen; the final text is already in the page
  function count(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    var text = el.textContent, m = text.match(/\d[\d,]*(\.\d+)?/);
    if (!m || !moving) return;
    var end = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0, comma = m[0].indexOf(',') > -1;
    var pre = text.slice(0, m.index), post = text.slice(m.index + m[0].length);
    function fmt(v) { var s = v.toFixed(dec); return comma ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
    // a shorter number can unwrap a line ("1 of the 15" against "10 of the 15" at 375): the block holding it keeps
    // its final height while it counts, so nothing below moves (the build measures the page as tall throughout)
    var box = el.parentElement, h = box && box.getBoundingClientRect().height;
    if (box) box.style.minHeight = h + 'px';
    play(A.track(1.0, function (u) {
      el.textContent = u >= 1 ? text : pre + fmt(end * A.ease.out(u)) + post;
      if (u >= 1 && box) box.style.minHeight = '';
    }));
  }

  if (moving) {
    // a block is shown, a rule drawn, a path's bars drawn, when it is reached
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        t.classList.add(t.classList.contains('tl') || t.classList.contains('meter') ? 'drawn' : 'seen');
        $('.num[data-count]', t).forEach(count);
        $('.mk', t).forEach(mark);
        seen.unobserve(t);
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -7% 0px' });
    $('[data-rv], .slide, .tl, .meter').forEach(function (n) { seen.observe(n); });
    // a figure plays once most of it is in the window, and idles only while it is there
    var stage = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var f = e.target;
        f._inview = e.isIntersecting && e.intersectionRatio >= 0.2;
        if (e.isIntersecting && e.intersectionRatio >= 0.55 && f._entry) enter(f);
      });
    }, { threshold: [0, 0.2, 0.55, 0.9] });
    var ready = function () {
      if (ready.done) return; ready.done = true;
      unit();
      $('svg.fig').forEach(function (f) { try { arm(f); if (!f.classList.contains('looped')) stage.observe(f); } catch (err) { f.classList.add('armed'); if (window.console) console.error(err); } });
      $('.loop').forEach(function (lp) { if (lp._motion) lp._motion(); });      // a looping stage plays its scenes by its own clock
    };
    // the figures' words are measured as they are armed, so the face must be in; never wait on it for long
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ready);
    setTimeout(ready, 1200);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) $('svg.fig').forEach(rest); });
  }

  // --- the decks' progress line: its length is the place in the page
  var prog = document.getElementById('prog');
  if (prog && raf) {
    var due = false, place = function () {
      due = false;
      var max = root.scrollHeight - window.innerHeight;
      prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0).toFixed(4) + ')';
    };
    window.addEventListener('scroll', function () { if (!due) { due = true; raf(place); } }, { passive: true });
    place();
  }

  // --- a work opens to its full account
  function setOpen(work, on) {
    work.classList.toggle('open', on);
    work.querySelector('h3 button').setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  $('.work').forEach(function (w) {
    w.querySelector('h3 button').addEventListener('click', function () { setOpen(w, !w.classList.contains('open')); });
  });
  function openFromHash() {
    var w = location.hash && document.getElementById(location.hash.slice(1));
    if (w && w.classList.contains('work')) { setOpen(w, true); w.scrollIntoView({ block: 'start' }); }
  }
  window.addEventListener('hashchange', openFromHash);

  // --- a visual that is a film: it plays, muted and looping, only while a fifth of it is in the window, as a looping
  //     stage does, and is paused out of it; with reduced motion it never plays and rests on its poster, as it does
  //     without this script. A closed work's film is clipped to nothing, so it is not in view.
  if (moving) {
    var roll = function (v) {
      var on = v._on && !document.hidden;
      if (on && v.paused) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!on && !v.paused) v.pause();
    };
    var film = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target._on = e.isIntersecting && e.intersectionRatio >= 0.2; roll(e.target); });
    }, { threshold: [0, 0.2, 0.5] });
    $('video.vis').forEach(function (v) { film.observe(v); });
    document.addEventListener('visibilitychange', function () { $('video.vis').forEach(roll); });
  }

  // --- a work's media: its pill plays the moving version in a dialog, which is emptied when it closes so nothing plays unseen
  var lb = null;
  function media(a) {
    if (!lb) {
      lb = document.createElement('dialog'); lb.className = 'lb';
      lb.innerHTML = '<div class="box"><button type="button" aria-label="Close">\u00d7</button><div class="in"></div></div><p></p>';
      document.body.appendChild(lb);
      lb.querySelector('button').addEventListener('click', function () { lb.close(); });
      lb.addEventListener('click', function (ev) { if (ev.target === lb) lb.close(); });
      lb.addEventListener('close', function () { lb.querySelector('.in').innerHTML = ''; });
    }
    var box = lb.querySelector('.in'), m;
    if (a.dataset.kind === 'video' || /\.(mp4|webm)$/.test(a.getAttribute('href'))) {
      m = document.createElement('video');
      m.src = a.getAttribute('href'); m.controls = true; m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = true;
    } else {
      m = document.createElement('img'); m.src = a.getAttribute('href');
    }
    m.setAttribute('aria-label', a.dataset.alt);
    box.innerHTML = ''; box.appendChild(m);
    lb.querySelector('p').textContent = a.dataset.cap;
    lb.showModal();
  }
  $('.wl .mi').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      if (typeof HTMLDialogElement !== 'function') return;
      ev.preventDefault(); media(a);
    });
  });

  // --- a filter lights the works, the Path's rows and the papers that carry it, and dims the rest: a competence
  //     (hover previews, click keeps), a tool of the skills or a post of the Path (click keeps). One filter is
  //     pinned at a time, whatever it came from, and clicking it again clears it. A filter changes only opacity.
  //     A tool and a post are spans in the page, made buttons here, so without the script they are only text. A
  //     tool stays a span in the line, given a button's role and keys, because a button cannot wrap inside a sentence
  $('span.tool[data-t]').forEach(function (sp) {
    sp.setAttribute('role', 'button'); sp.setAttribute('tabindex', '0'); sp.setAttribute('aria-pressed', 'false');
    sp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sp.click(); } });
  });
  $('span.seg[data-p]').forEach(function (sp) {
    var b = document.createElement('button');
    for (var i = 0; i < sp.attributes.length; i++) b.setAttribute(sp.attributes[i].name, sp.attributes[i].value);
    while (sp.firstChild) b.appendChild(sp.firstChild);
    b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    sp.parentNode.replaceChild(b, sp);
  });
  var chips = $('.chip[data-c]'), tools = $('.tool[role="button"]'), segs = $('button.seg'), say = document.querySelector('.filter-say'),
      tsay = document.querySelector('.tool-say'), comps = $('.comps div'), pinned = null;      // {a: the attribute it reads, v: its id, say}
  function show(f) {
    root.classList.toggle('filtering', !!f);
    $('[data-cs], [data-ts], [data-ps]').forEach(function (el) { el.classList.toggle('match', !!f && (el.getAttribute('data-' + f.a) || '').split(' ').indexOf(f.v) > -1); });
    var on = function (a, v) { return pinned && pinned.a === a && pinned.v === v ? 'true' : 'false'; };
    chips.forEach(function (b) { b.setAttribute('aria-pressed', on('cs', b.dataset.c)); });
    tools.forEach(function (b) { b.setAttribute('aria-pressed', on('ts', b.dataset.t)); });
    segs.forEach(function (b) { b.setAttribute('aria-pressed', on('ps', b.dataset.p)); });
    comps.forEach(function (d) { d.classList.toggle('on', !!pinned && pinned.a === 'cs' && d.dataset.c === pinned.v); });      // its text only once selected, so pointing moves nothing
    say.textContent = f ? f.say : say.dataset.rest;
    if (tsay) tsay.textContent = f && f.a === 'ts' ? f.say : tsay.dataset.rest;
  }
  function pin(a, v, text) { pinned = pinned && pinned.a === a && pinned.v === v ? null : { a: a, v: v, say: text }; show(pinned); }
  var comp = function (b) { return { a: 'cs', v: b.dataset.c, say: b.dataset.say }; };
  chips.forEach(function (b) {
    b.addEventListener('click', function () { pin('cs', b.dataset.c, b.dataset.say); });
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(comp(b)); });
    b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show(pinned); });
    b.addEventListener('focus', function () { if (b.matches(':focus-visible')) show(comp(b)); });
    b.addEventListener('blur', function () { show(pinned); });
  });
  tools.forEach(function (b) { b.addEventListener('click', function () { pin('ts', b.dataset.t, b.dataset.say); }); });
  segs.forEach(function (b) { b.addEventListener('click', function () { pin('ps', b.dataset.p, b.dataset.say); }); });
  var all = document.querySelector('.chip.all');
  if (all) all.addEventListener('click', function () { pinned = null; show(null); });
  // and the other way: a work under the pointer lights its competences
  $('.work').forEach(function (w) {
    var cs = w.dataset.cs.split(' ');
    function lit(on) { chips.forEach(function (b) { b.classList.toggle('lit', on && cs.indexOf(b.dataset.c) > -1); }); }
    w.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') lit(true); });
    w.addEventListener('pointerleave', function () { lit(false); });
  });

  // --- a segment of the Path too narrow for its short label sets its narrow one, or hides it (its full text is its
  //     title); measured once the face is in and again when the width changes. Without the script a long label is
  //     cut with an ellipsis
  function fit() {
    $('.seg').forEach(function (sg) {
      var l = sg.querySelector('.sl'), over = function () { return l.scrollWidth > l.clientWidth + 0.5; };
      if (!l) return;
      if (!l.dataset.short) l.dataset.short = l.textContent;
      l.textContent = l.dataset.short; sg.classList.remove('tight');
      if (over() && sg.dataset.narrow) l.textContent = sg.dataset.narrow;      // the shorter label the config gives
      if (over()) sg.classList.add('tight');
    });
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);

  // a filter named in the address is pinned: ?c= a competence, ?t= a tool, ?p= a post
  var asked = new URLSearchParams(location.search);
  [['c', chips, 'cs'], ['t', tools, 'ts'], ['p', segs, 'ps']].forEach(function (k) {
    var b = asked.get(k[0]) && k[1].filter(function (x) { return x.dataset[k[0]] === asked.get(k[0]); })[0];
    if (b) pin(k[2], b.dataset[k[0]], b.dataset.say);
  });
  openFromHash();
})();
