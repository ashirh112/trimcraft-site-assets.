/* Trimcraft home: the 3D story, on every screen size, as on the original site.
   Phones (under 768px) get the original phone home (stage-m.html, home3d-m.css, phone settings and menu),
   tablets and laptops (768 to 1199px) the main home with the lighter settings, desktops the main home.
   A navy veil (html.tc3d-hold, set in the page head) covers the page while the scene loads; the scene then
   fades in over it with its own loader. If the scene cannot start, the veil lifts and the native home stays. */
(function () {
  'use strict';
  var cur = document.currentScript;
  var B = (cur && cur.getAttribute('data-base')) || '';
  // code (scripts, styles, stage) can come from a newer commit than the photos (data-code), so a code update does not
  // make every photo a first-time download from the file host
  var CODE = (cur && cur.getAttribute('data-code')) || B;
  function src(f) { return CODE + f; } // scripts, styles and the stage come with the code; photos stay on B
  // the stage and its stylesheet can stay on the commit the page head preloads (data-stage) while scripts move on
  var STG = (cur && cur.getAttribute('data-stage')) || CODE;
  var D = document, H = D.documentElement, W = window;
  // the window size, refreshed on resize, for code that runs every frame: on phones each innerWidth/innerHeight
  // read during a scroll frame forces the whole page to be laid out again
  if (!W.__tcVwh) { W.__tcVwh = function () { W.__tcVW = W.innerWidth; W.__tcVH = W.innerHeight; }; W.__tcVwh(); W.addEventListener('resize', W.__tcVwh, true); }
  function lift() {
    if (!H.classList.contains('tc3d-hold')) return;
    H.classList.add('tc3d-lift');
    setTimeout(function () { H.classList.remove('tc3d-hold', 'tc3d-lift'); }, 650);
  }
  if (!B || W.__tc3d) return;
  W.__tc3d = 1;
  var GPU = '';
  try {
    var t = D.createElement('canvas'), g0 = t.getContext('webgl2') || t.getContext('webgl');
    if (!g0) return lift();
    // which graphics chip this is: phones are sized by what their chip can do, not only by their screen
    try { var ri = g0.getExtension('WEBGL_debug_renderer_info'); GPU = String(g0.getParameter(ri ? ri.UNMASKED_RENDERER_WEBGL : g0.RENDERER) || ''); } catch (e) {}
    try { var lc = g0.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch (e) {}
  } catch (e) { return lift(); }
  /* 0 = entry and older mid-range phone chips (Mali-G52/G57/G68, Adreno 5xx/60x-63x, PowerVR), or little memory;
     1 = current mid-range (Mali-G7x/G610/G615, Adreno 64x-69x); 2 = flagship phones, tablets with a strong chip, computers. */
  var TIER = (function () {
    var g = GPU.toLowerCase(), mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8;
    if (/mali-(t|g[1-6]\d\b|g5|g6[0-9]\b)|adreno[^\d]*([1-5]\d\d|6[0-3]\d)\b|powervr|sgx/.test(g)) return 0;
    if (/mali-g(7\d|61\d)\b|adreno[^\d]*6[4-9]\d\b/.test(g)) return mem <= 4 ? 0 : 1;
    if (mem <= 3 || cores <= 4 && /android/i.test(navigator.userAgent)) return 0;
    return 2;
  })();
  W.__tcGpu = GPU; W.__tcTier = TIER;
  H.classList.add('tc-tier' + TIER);

  var yEl = D.querySelector('.founding-year');
  var Y = ((yEl && yEl.textContent.match(/\d{4}/)) || ['1990'])[0];
  var N = new Date().getFullYear() - (+Y);
  var w = W.innerWidth || H.clientWidth || 9999;
  var phone = w < 768;
  var coarse = (W.matchMedia && matchMedia('(pointer:coarse)').matches) || navigator.maxTouchPoints > 0;
  var SFX = phone ? '-m' : '';
  var SCRIPTS = phone
    ? ['js/tc-ink.js', 'js/tc-steps.js', 'ring.js', 'js/tc-boot.js', 'app.js', 'js/tc-work.js',
      'js/tc-ship.js', 'js/tc-shape.js', 'js/tc-arc.js', 'js/tc-sus.js', 'js/tc-fix.js', 'js/tc-res.js', 'js/tc-adapt.js']
    : ['js/tc-ink.js', 'js/tc-steps.js', 'ring.js', 'js/tc-boot.js', 'app.js',
      'js/tc-ship.js', 'js/tc-shape.js', 'js/tc-arc.js', 'js/tc-sus.js', 'js/tc-fix.js', 'menu.js', 'js/tc-bgc.js', 'js/tc-perf.js', 'js/tc-res.js'];

  /* sharp-mobile, phones: the page shows first. Instead of the navy cover and the ink loader, the still picture of the
     scene's first frame shows at once, with the real header, headline and buttons over it. The live 3D fades in over
     the picture when it is ready (the picture is the same frame, so the hand-over cannot be seen). Once the scene has
     taken over, this layer removes itself and everything is exactly as before. A Back visit (which returns into the
     story) keeps the old opening. Off with ?early=0. */
  var EARLY = false;
  try {
    var navE = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    // phones now get the loader too, so the scene is fully warmed up before it shows (the still-picture opening stays available with ?early=1)
    EARLY = phone && !(navE && navE.type === 'back_forward') && /[?&]early=1/.test(location.search);
  } catch (e) { EARLY = false; }
  var earlyCss = null;
  function earlyOff() {
    if (!EARLY) return; EARLY = false;
    H.classList.remove('tc-early');
  }
  function earlyGone() { earlyOff(); H.classList.remove('tc-e'); if (earlyCss) { earlyCss.remove(); earlyCss = null; } }
  if (EARLY) {
    earlyCss = D.createElement('style');
    earlyCss.id = 'tc-early-css';
    earlyCss.textContent =
      'html.tc-early.tc3d-hold body::before,html.tc-early.tc3d-hold body::after{display:none!important}' +
      'html.tc-early .tc3d-root .loader{visibility:hidden!important}' +
      'html.tc-early .tc3d-root .stage>.blk.wide:not(.about),html.tc-early .tc3d-root .stage>.logos{visibility:visible!important}' +
      'html.tc-early .tc3d-root .stage>.blk.wide:not(.about) [data-i],html.tc-early .tc3d-root .stage>.blk.wide:not(.about) .w>span,html.tc-early .tc3d-root .stage>.logos [data-i]{opacity:1!important;transform:none!important}' +
      'html.tc-early,html.tc-early body{overflow:hidden!important}' +
      // the header, headline and logos are already on screen, so they do not play the focus-in they used to play
      // when the loader lifted (this part stays for the whole visit; the headline keeps its gentle hover)
      'html.tc-e body.ready .tc3d-root header,html.tc-e body.ready .tc3d-root .stage>.logos{animation:none!important}' +
      'html.tc-e body.ready .tc3d-root .stage>.blk.wide:not(.about){animation:tchover 7s ease-in-out 1.7s infinite!important}';
    D.head.appendChild(earlyCss);
    H.classList.add('tc-early', 'tc-e');
    // hand back to the scene once it has revealed and its own headline styles have reached their final state
    (function waitReveal() {
      if (!EARLY) return;
      var R = W.__tcRevealAt;
      if (R) {
        var blk = D.querySelector('.tc3d-root .stage>.blk.wide:not(.about)');
        var parts = blk ? blk.querySelectorAll('[data-i],.w>span') : [];
        var fin = !!blk && blk.style.visibility === 'visible';
        for (var i = 0; fin && i < parts.length; i++) { var o = parts[i].style.opacity; if (o !== '' && +o < 1) fin = false; }
        if (fin || performance.now() - R > 4000) return earlyOff();
      }
      requestAnimationFrame(waitReveal);
    })();
    setTimeout(earlyOff, 30000); // never keep this layer for long
  }

  // every script starts downloading now, side by side; they still run one after another, in order, from the cache
  SCRIPTS.forEach(function (f) {
    var l = D.createElement('link');
    l.rel = 'preload'; l.as = 'script'; l.href = src(f);
    D.head.appendChild(l);
  });

  /* Touch screens: the address bar slides in and out while you scroll, which changes the window height and
     fires resize. The scene would rebuild its canvas and re-measure every part each time, so scrolling hitches.
     Here the height the scene sees is the full screen height (the same height CSS vh uses), and resizes that
     only come from the address bar are not passed on. A real change (rotation, new width) still is. */
  if (coarse) {
    H.classList.add('tc3d-touch');
    var probe = D.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
    H.appendChild(probe);
    var ihDesc = Object.getOwnPropertyDescriptor(Window.prototype, 'innerHeight') || Object.getOwnPropertyDescriptor(W, 'innerHeight');
    var rawH = function () { return ihDesc && ihDesc.get ? ihDesc.get.call(W) : H.clientHeight; };
    var LH = Math.max(probe.offsetHeight || 0, rawH()), lastW = W.innerWidth, skip = false;
    try { Object.defineProperty(W, 'innerHeight', { configurable: true, get: function () { return Math.max(LH, rawH()); } }); } catch (e) {}
    // runs before every other resize listener and decides whether this resize is real
    W.addEventListener('resize', function () {
      var nw = W.innerWidth;
      if (nw === lastW) { skip = true; return; }
      skip = false; lastW = nw; LH = Math.max(probe.offsetHeight || 0, rawH());
    });
    var addRaw = W.addEventListener;
    W.addEventListener = function (type, fn, opt) {
      if (type === 'resize' && fn) {
        var f = fn;
        fn = function (e) { if (skip) return; return typeof f === 'function' ? f.call(this, e) : f.handleEvent(e); };
      }
      return addRaw.call(this, type, fn, opt);
    };
  }


  /* Start-up work is cut into short slices so a slow phone never freezes for long while the scene gets ready.
     __tcSlices runs a list of small jobs, a few milliseconds' worth per turn, and yields to the browser in between. */
  var post = (function () {
    if (typeof MessageChannel === 'undefined') return function (f) { setTimeout(f, 0); };
    var q = [], ch = new MessageChannel();
    // tasks over 50 ms are noted in window.__tcPJ ([start ms, length ms, step]) so a slow phone can be read remotely
    ch.port1.onmessage = function () {
      var f = q.shift(); if (!f) return;
      var t = performance.now(); f(); var d = performance.now() - t;
      if (d > 50) { var J = W.__tcPJ || (W.__tcPJ = []); if (J.length < 60) J.push([Math.round(t), Math.round(d), f.__tcL || (f.name === 'run' ? 'slice ' + (W.__tcJL || '') : f.name || '')]); }
    };
    return function (f) { q.push(f); ch.port2.postMessage(0); };
  })();
  W.__tcPost = post;
  /* A photo handed to the graphics card as an <img> is decoded on the main thread inside that call (hundreds of ms on a
     slow phone). createImageBitmap decodes it on another thread first; the upload then only copies pixels. Orientation,
     alpha and colour handling are set to exactly what the scene's own upload uses, so the pixels are identical. */
  W.__tcBmp = function (t) {
    try {
      var img = t && t.image, d = W.__tcDbg || {}, pr = d.pr;
      if (!img || !W.createImageBitmap || !(img instanceof HTMLImageElement) || !img.complete || !img.naturalWidth || t.isVideoTexture) return Promise.resolve();
      if (t.__bmp) return t.__bmp;
      if (['', 'srgb', 'srgb-linear'].indexOf(t.colorSpace || '') < 0) return Promise.resolve();
      var up = function () { var p = pr && pr.properties && pr.properties.get(t); return !!(p && p.__webglTexture); };
      if (up()) return Promise.resolve();
      return (t.__bmp = createImageBitmap(img, { imageOrientation: t.flipY ? 'flipY' : 'from-image', premultiplyAlpha: t.premultiplyAlpha ? 'premultiply' : 'none', colorSpaceConversion: 'none' }).then(function (bm) {
        t.__bmpDone = true;
        if (t.image !== img || up()) { try { bm.close(); } catch (e) {} return; }
        t.image = bm; t.flipY = false; t.needsUpdate = true;
      }, function () { t.__bmpDone = true; }));
    } catch (e) { return Promise.resolve(); }
  };
  // a slice takes another job only if the last job, repeated, would still end inside 8 ms
  var BUDGET = function () { return W.__tcSlice || 8; };
  W.__tcSlices = function (jobs, done) {
    var i = 0;
    (function run() {
      var s0 = performance.now(), t = s0, last = 0;
      while (i < jobs.length && (t === s0 || t - s0 + last < BUDGET())) {
        W.__tcJL = jobs[i].__tcL || ''; try { jobs[i](); } catch (e) {} i++;
        var t1 = performance.now(); last = t1 - t; t = t1;
      }
      if (i < jobs.length) post(run); else if (done) post(done);
    })();
  };
  /* Card pictures are painted one per turn, never two in the same frame. */
  var paintQ = [], painting = false;
  W.__tcPaint = function (fn) {
    paintQ.push(fn);
    if (painting) return;
    painting = true;
    (function next() { var f = paintQ.shift(); if (!f) { painting = false; return; } try { f(); } catch (e) {} post(next); })();
  };
  /* Shader programs for the whole scene, object by object in short slices (the stock call does them all in one go),
     including both sides of see-through two-sided parts, which the renderer draws as two passes. Calls back when the
     graphics driver has finished linking them in its own threads. */
  W.__tcCompileA = function (pr, sc, cam, cb) {
    var reps = [], seen = {}, mats = new Set(), fin = false;
    var done = function () { if (fin) return; fin = true; try { cb(); } catch (e) {} };
    try {
      // one object for each material and object kind (a program depends on both), a handful per slice
      sc.traverse(function (o) {
        if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
          var k = m.uuid + '|' + (o.receiveShadow ? 1 : 0) + (o.isInstancedMesh ? 1 : 0) + (o.isSkinnedMesh ? 1 : 0) + (o.isPoints ? 1 : 0) + (o.isLine ? 1 : 0) + (o.isSprite ? 1 : 0) + (o.morphTargetInfluences ? 1 : 0) + (o.geometry && o.geometry.attributes && o.geometry.attributes.color ? 1 : 0) + (o.geometry && o.geometry.attributes && o.geometry.attributes.tangent ? 1 : 0);
          if (!seen[k]) { seen[k] = 1; reps.push(o); }
        });
      });
    } catch (e) { return done(); }
    var batch = function (list) {
      // the renderer only walks what it is given: a stand-in holding just these objects, the scene supplying the lights
      var holder = { traverse: function (f) { list.forEach(f); }, traverseVisible: function () {} };
      try { pr.compile(holder, cam, sc).forEach(function (m) { mats.add(m); }); } catch (e) {}
      list.forEach(function (o) {
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
          if (m && m.transparent && m.side === 2 && !m.forceSinglePass) {
            var h1 = { traverse: function (f) { f(o); }, traverseVisible: function () {} };
            try {
              m.side = 1; m.needsUpdate = true; pr.compile(h1, cam, sc);
              m.side = 0; m.needsUpdate = true; pr.compile(h1, cam, sc);
            } catch (e) {}
            m.side = 2; m.needsUpdate = true;
          }
        });
      });
    };
    var jobs = [];
    var per = phone ? 3 : 6; // phones: three objects' programs per job
    for (var i = 0; i < reps.length; i += per) (function (l) { var j = function () { batch(l); }; j.__tcL = 'compile'; jobs.push(j); })(reps.slice(i, i + per));
    W.__tcSlices(jobs, function () {
      var t0 = performance.now();
      (function poll() {
        var wait = false;
        mats.forEach(function (m) {
          var p = pr.properties.get(m).currentProgram;
          if (!p || p.isReady()) mats.delete(m); else wait = true;
        });
        if (!wait || performance.now() - t0 > 4000) return done();
        setTimeout(poll, 8);
      })();
    });
  };
  W.TC3D_BASE = B; W.TC3D_YEAR = Y;
  // the same settings the original pages set in their head
  if (phone) {
    // sharp-mobile: every phone that copes draws the scene at 2x with smoothed edges and full-size pictures (iPhones
    // report 6 cores, which used to switch the smoothing off and made edges look stepped). Only genuinely weak phones
    // (entry graphics chip, 4 GB memory or less, or 4 cores or fewer) keep the lighter settings they had before.
    // If frames get slow, tc-adapt.js steps the drawing density back down (never below 1.5x, the old setting).
    var mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8;
    var weak = TIER === 0 || mem <= 4 || cores <= 4;
    W.TC_MOBILE = true; W.TCAA = !weak; W.TC_DPR_CAP = weak ? 1.5 : 2; W.TC_TEX_SCALE = weak ? 0.5 : 1; W.TC_SMALL_TEX = weak;
    W.__tcTexMax = weak ? 1024 : 1536; // 1536 looks the same as 2048 on a 2x phone and needs about a third less graphics memory
    if (weak) W.TC_LOWDEV = 1;
    W.TC_IDLE = true; W.TC_NATIVE_SCROLL = true; W.TCQ = true; W.__tcInkDur = EARLY ? 1 : 700; W.TC_REVEAL_MS = 900;
    H.dataset.phone = '1';
  } else {
    if (w < 1200) {
      W.TCAA = false; W.TC_DPR_CAP = 1.35; W.TC_TEX_SCALE = 0.85; W.TC_SMALL_TEX = true; W.TC_IDLE = true;
      if (coarse || w < 1024) W.TC_NATIVE_SCROLL = true;
    } else { W.TC_DPR_CAP = 2; W.TC_IDLE = true; W.__tcTexMax = 2048; } // the size these screens keep on the graphics card anyway
    W.TCQ = true; // the short opening (the same one phones and returning visitors get), so the story starts sooner
  }

  /* Laptops and tablets: after the opening, the photos the scene still needs (work cards and the rest) load one at a
     time in quiet moments. While you scroll they wait, apart from one every 300 ms, so the first scrolls never stall. */
  if (!phone) {
    var lastInput = 0;
    ['wheel', 'scroll', 'keydown', 'touchmove', 'pointerdown'].forEach(function (t) {
      W.addEventListener(t, function () { lastInput = performance.now(); }, { passive: true });
    });
    // work that would freeze a frame (drawing a finished photo into its card) waits for a quiet moment; while you
    // keep scrolling, one item still goes through every 1.2 s so nothing waits for ever
    var gate = [], pumping = false, lastRun = 0;
    function pump() {
      if (!gate.length) { pumping = false; return; }
      var now = performance.now();
      if (now - lastInput < 300 && now - lastRun < 1200) { setTimeout(pump, 120); return; }
      if (now - lastRun < 450) { setTimeout(pump, 150); return; } // leftovers are spaced out, so they never run back to back
      lastRun = now;
      try { gate.shift()(); } catch (e) {}
      if (W.requestIdleCallback) requestIdleCallback(pump, { timeout: 300 }); else setTimeout(pump, 50);
    }
    W.__tcGate = function (fn) {
      if (!W.__tcRevealAt) return fn();
      gate.push(fn);
      if (!pumping) { pumping = true; setTimeout(pump, 0); }
    };
    W.__tcQueue = function () {
      var lastForced = performance.now();
      function step() {
        var q = W.__tcBootQ;
        if (!q || !q.length || W.__tcDead) return;
        var now = performance.now();
        if (now - lastInput < 350 && now - lastForced < 300) { setTimeout(step, 120); return; }
        lastForced = now;
        try { q.shift()(); } catch (e) {}
        if (W.requestIdleCallback) requestIdleCallback(step, { timeout: 400 }); else setTimeout(step, 60);
      }
      setTimeout(step, 400);
    };
  }

  /* Before the scene is shown (it is still behind the poster and loader): get the slow first-time work out of the way,
     so the opening plays smoothly from its first frame.
     1. the photos the later sections need are fetched and prepared now, not during the opening (up to a time limit);
     2. every picture is handed to the graphics card, a few per frame;
     3. the scene's shaders are compiled again, now including the materials those photos created;
     4. the scene has to draw three quick frames in a row before the loader lets go. */
  /* Until the loader has lifted, everything that moves in the opening picture is held at its starting pose (the scene
     itself holds its clock and ignores the pointer): the background colour fields and the floor glow. The poster is a
     picture of exactly this pose, so poster, loader and live scene show the same image and the hand-over cannot be seen. */
  (function holdPose() {
    if (W.__tcRevealAt) {
      W.__tcSkip = false;
      (holdPose.held || []).forEach(function (a) { try { a.currentTime = 0; a.play(); } catch (e) {} });
      return;
    }
    try {
      var bg = D.querySelector('.tc3d-root .tc-bg');
      if (bg) {
        if (W.__tcBgcSync) W.__tcBgcSync();
        if (bg.style.getPropertyValue('--bx')) { bg.style.removeProperty('--bx'); bg.style.removeProperty('--by'); }
        var nowT = performance.now();
        if (bg.getAnimations && (!holdPose.t || nowT - holdPose.t > 400)) {
          holdPose.t = nowT;
          bg.getAnimations({ subtree: true }).forEach(function (a) {
            if (a.__tcHeld) return;
            try { a.currentTime = 0; a.pause(); a.__tcHeld = 1; (holdPose.held = holdPose.held || []).push(a); } catch (e) {}
          });
        }
      }
    } catch (e) {}
    requestAnimationFrame(holdPose);
  })();

  /* Before the scene is shown (behind the poster and loader) everything the first frame would otherwise do at once is
     done ahead, in slices of a few milliseconds:
     1. every picture is handed to the graphics card, one per slice;
     2. the shadow shaders (depth and soft-shadow blur) are linked in the driver's own threads, against a target of the
        same kind as the shadow map, so the first shadow does not wait for them;
     3. each linked program is asked once for its inputs (that question waits for the link, so it is asked when ready);
     4. every shape is sent to the graphics card, eight per job, drawn into a 4 pixel corner;
     5. one full drawing, shadows included, still into the corner, so the first visible frame has nothing new to do. */
  W.__tcPre = function (doneCb) {
    var d = W.__tcDbg || {}, pr = d.pr, sc = d.an, cam = d.Bi, ms = [], fin = false, sm = pr && pr.shadowMap, au;
    // the hidden scene (under the loader) is not drawn between the slices: a full frame there costs more than a slice
    var skip0 = W.__tcSkip; W.__tcSkip = true;
    var end = function () {
      if (fin) return; fin = true;
      // the warm-up that follows keeps the hidden scene undrawn anyway: the frame started just before it (a full drawing
      // nobody sees, the longest task left before the reveal) is skipped too
      W.__tcSkip = W.__tcWarm ? true : skip0;
      ms.forEach(function (o) { o.visible = true; });
      try { pr.setRenderTarget(null); pr.setScissorTest(false); if (sm) { sm.autoUpdate = au; sm.needsUpdate = true; } } catch (e) {}
      // the next step starts in its own task
      var nx = function () { try { doneCb(); } catch (e) {} }; nx.__tcL = 'pre-done'; post(nx);
    };
    try {
      if (!pr || !sc || !cam) return end();
      // the photos the later sections need start downloading now, while the pre-warm runs; they are only prepared
      // (one per task) once the next step starts, exactly as before
      try {
        var xq = W.__tcXq || [];
        W.__tcXq = []; W.__tcEarlyN = xq.length; W.__tcEarlyQ = []; W.__tcGate0 = W.__tcGate;
        W.__tcGate = function (fn) {
          if (W.__tcRevealAt || !W.__tcEarlyQ) return W.__tcGate0 ? W.__tcGate0(fn) : fn();
          W.__tcEarlyQ.push(fn);
        };
        xq.forEach(function (f) { try { f(); } catch (e) { W.__tcEarlyN--; } });
        setTimeout(function () { var e = W.__tcEarlyQ; if (!e) return; W.__tcEarlyQ = null; e.forEach(function (fn) { try { W.__tcGate0 ? W.__tcGate0(fn) : fn(); } catch (x) {} }); }, 15000); // never strand a photo
      } catch (e) {}
      setTimeout(end, 6000); // never hold the opening for this
      sc.traverseVisible(function (o) { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) ms.push(o); });
      // 1. pictures (for at most 1.5 s; anything left is handed over in the next step, one per frame)
      var tPre = performance.now(), texList = [];
      var KEYS = ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap'], seen = {}, texJobs = [];
      sc.traverse(function (o) {
        var mm = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        mm.forEach(function (m) { KEYS.forEach(function (k) {
          var t = m[k], im = t && t.image;
          if (t && im && !seen[t.uuid] && t.version > 0 && (im.width || im.videoWidth) && im.complete !== false && !t.isVideoTexture) {
            seen[t.uuid] = 1; texList.push(t); var tj = function () { if (performance.now() - tPre < 1500) pr.initTexture(t); }; tj.__tcL = 'picture'; texJobs.push(tj);
          }
        }); });
      });
      // 2. shadow shaders
      var light = null;
      sc.traverseVisible(function (o) { if (!light && o.isLight && o.castShadow && o.shadow) light = o; });
      var sx = sm && sm.__tc, shJobs = [], shMats = [], tmpRT = null;
      if (sm && sm.enabled && light && sx && light.shadow.map === null) {
        var bs = light.shadow.blurSamples;
        if (sm.type === 3 && sx.v.defines.VSM_SAMPLES !== bs) {
          sx.v.defines.VSM_SAMPLES = bs; sx.h.defines.VSM_SAMPLES = bs; sx.v.needsUpdate = true; sx.h.needsUpdate = true;
        }
        var vsm = sm.type === 3, flip = { 0: 1, 1: 0, 2: 2 }, keys = {};
        sc.traverseVisible(function (o) {
          if (!(o.isMesh || o.isLine || o.isPoints) || !(o.castShadow || o.receiveShadow && vsm)) return;
          var mm = Array.isArray(o.material) ? o.material : [o.material];
          mm.forEach(function (m) {
            if (!m || !m.visible) return;
            var side = m.shadowSide !== null && m.shadowSide !== void 0 ? m.shadowSide : (vsm ? m.side : flip[m.side]);
            var k = [side, !!m.map, !!m.alphaMap, m.alphaTest > 0, o.receiveShadow, !!o.isInstancedMesh, !!o.isPoints, !!o.isLine].join();
            if (keys[k]) return; keys[k] = 1;
            var dm = sx.depth.clone();
            dm.side = side; dm.map = m.map; dm.alphaMap = m.alphaMap; dm.alphaTest = m.alphaTest;
            shMats.push(dm);
            shJobs.push(function () { var om = o.material, ch = o.children; o.material = dm; o.children = []; try { pr.compile(o, light.shadow.camera, sc); } finally { o.material = om; o.children = ch; } });
          });
        });
        if (vsm) [sx.v, sx.h].forEach(function (m) {
          shMats.push(m);
          shJobs.push(function () { var q = sx.quad, om = q.material; q.material = m; try { pr.compile(q, light.shadow.camera, sc); } finally { q.material = om; } });
        });
        // shadow maps and their blur target carry no colour space and no tone mapping: link against a target like them
        shJobs.unshift(function () {
          tmpRT = W.__tcRTClass ? new W.__tcRTClass(1, 1) : null;
          if (tmpRT) pr.setRenderTarget(tmpRT);
        });
        shJobs.push(function () { pr.setRenderTarget(null); });
      }
      // 4. shapes, eight per job, drawn into the corner with shadows off
      var geoJobs = [];
      var gper = phone ? 4 : 8; // phones: four shapes per job
      for (var gi = 0; gi < ms.length; gi += gper) (function (b) {
        var j = function () {
          b.forEach(function (o) { o.visible = true; });
          pr.render(sc, cam);
          b.forEach(function (o) { o.visible = false; });
        };
        j.__tcL = 'shapes'; geoJobs.push(j);
      })(ms.slice(gi, gi + gper));
      ms.forEach(function (o) { o.visible = false; });
      pr.setScissor(0, 0, 4, 4); pr.setScissorTest(true);
      if (sm) { au = sm.autoUpdate; sm.autoUpdate = false; sm.needsUpdate = false; }
      var ready = function (list, cb) {
        var t0 = performance.now();
        (function poll() {
          var wait = list.some(function (m) { var p = pr.properties.get(m).currentProgram; return p && !p.isReady(); });
          if (!wait || performance.now() - t0 > 2500) return cb();
          setTimeout(poll, 8);
        })();
      };
      var asked = function () {
        // 3. every linked program asked once for its inputs, one per job
        var pj = [];
        (pr.info.programs || []).forEach(function (p) { if (!p.__tcAsked && p.isReady()) { var aj = function () { p.__tcAsked = 1; p.getUniforms(); p.getAttributes(); }; aj.__tcL = 'inputs'; pj.push(aj); } });
        return pj;
      };
      var bmps = texList.map(function (t) { return W.__tcBmp(t); });
      Promise.race([Promise.all(bmps), new Promise(function (r) { setTimeout(r, 1500); })]).then(function () { tPre = performance.now(); W.__tcSlices(texJobs.concat(shJobs), function () {
        ready(shMats, function () {
          W.__tcSlices(asked().concat(geoJobs), function () {
            // 5. one full drawing into the corner, shadows included
            var full = function () {
              ms.forEach(function (o) { o.visible = true; });
              if (sm) sm.needsUpdate = true;
              pr.render(sc, cam);
              ms.forEach(function (o) { o.visible = false; });
            };
            full.__tcL = 'full-draw';
            W.__tcSlices([full].concat(asked()), end);
          });
        });
      }); });
    } catch (e) { end(); }
  };

  W.__tcWarm = function (doneCb) {
    var t0 = performance.now(), fin = false, d = W.__tcDbg || {}, pr = d.pr, sc = d.an, cam = d.Bi;
    var CAP = phone ? 1500 : 3500;
    var end = function () {
      if (fin) return; fin = true;
      try { doneCb(); } catch (e) {}
      try {
        var pl = D.querySelector('.tc3d-root .tc-poster-live');
        if (pl) { pl.style.opacity = '0'; setTimeout(function () { pl.remove(); }, 700); }
      } catch (e) {}
      // the scene now stands still on exactly the picture the poster shows, so nothing is redrawn while the loader lifts
      W.__tcSkip = true;
      var un = function () { W.__tcSkip = false; W.removeEventListener('resize', un); };
      W.addEventListener('resize', un);
      setTimeout(un, 6000);
    };
    setTimeout(end, CAP + 3500); // never hold the opening longer than this
    try {
      var q = W.__tcXq || [], pend = q.length + (W.__tcEarlyN || 0), og = ('__tcGate0' in W) ? W.__tcGate0 : W.__tcGate;
      W.__tcXq = [];
      // each photo is prepared in its own short task, never several in one frame
      var gq = [], gbusy = false;
      var gpump = function () {
        if (W.__tcRevealAt) { while (gq.length) { og ? og(gq.shift()) : gq.shift()(); } gbusy = false; return; }
        var s0 = performance.now();
        // one photo per task: each photo's follow-up (painting its card) runs right after it, in the same task
        if (gq.length) { try { gq.shift()(); } catch (e) {} pend--; }
        if (gq.length) setTimeout(gpump, 0); else gbusy = false;
      };
      W.__tcGate = function (fn) {
        if (W.__tcRevealAt) return og ? og(fn) : fn();
        gq.push(fn);
        if (!gbusy) { gbusy = true; setTimeout(gpump, 0); }
      };
      var eq = W.__tcEarlyQ || []; W.__tcEarlyQ = null; eq.forEach(function (fn) { W.__tcGate(fn); });
      // each waiting photo starts in its own task (they all started in one)
      q.forEach(function (f) { var j = function () { try { f(); } catch (e) { pend--; } }; j.__tcL = 'photo-start'; post(j); });
      // while the photos are prepared and handed to the graphics card the hidden scene is not drawn at all (it is
      // covered by the loader); it draws again for the last step, which checks that it runs smoothly
      W.__tcSkip = true;
      var stage = 0, texs = null, ti = 0, tStage = 0, last = 0, good = 0;
      var KEYS = ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap'];
      var tick = function (now) {
        if (fin) return;
        try {
          if (stage === 0) {
            if (pend <= 0 || now - t0 > CAP) { stage = 1; tStage = now; }
          } else if (stage === 1) {
            if (!texs) {
              texs = []; var seen = {};
              if (sc && pr && pr.initTexture) sc.traverse(function (o) {
                var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
                ms.forEach(function (m) { KEYS.forEach(function (k) {
                  var t = m[k], im = t && t.image;
                  if (t && im && !seen[t.uuid] && (im.width || im.videoWidth) && im.complete !== false && !t.isVideoTexture) { seen[t.uuid] = 1; texs.push(t); W.__tcBmp(t); }
                }); });
              });
            }
            var s0 = performance.now();
            // a photo still being decoded on its own thread is waited for (the 1.5 s limit below still applies)
            if (ti < texs.length && !(texs[ti].__bmp && !texs[ti].__bmpDone) && performance.now() - s0 < 5) { try { pr.initTexture(texs[ti]); } catch (e) {} ti++; }
            if (ti >= texs.length || now - tStage > 1500) {
              stage = 2; tStage = now;
              var nx = function () { if (stage === 3) return; stage = 3; W.__tcSkip = false; tStage = performance.now(); good = 0; last = 0; };
              try { W.__tcCompileA ? W.__tcCompileA(pr, sc, cam, nx) : pr.compileAsync(sc, cam).then(nx, nx); } catch (e) { nx(); }
              setTimeout(nx, 1500);
            }
          } else if (stage === 3) {
            if (last) good = now - last < 34 ? good + 1 : 0;
            last = now;
            if (good >= 3 || now - tStage > 900) return end();
          }
        } catch (e) { return end(); }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch (e) { end(); }
  };

  var root, done = false, timers = [];
  function abort() {
    if (done) return; done = true;
    W.__tcHold = true;
    try { W.__tcLenis && W.__tcLenis.destroy(); } catch (e) {}
    timers.forEach(clearInterval);
    if (root) root.remove();
    H.classList.remove('tc3d', 'tc3d-fade', 'tc3d-on', 'lenis', 'lenis-smooth');
    H.style.overflow = '';
    earlyGone();
    lift();
  }

  /* listeners the original scripts expect from page load: collected now, called once they have all run */
  var held = [], cap = true;
  function hook(T) {
    var orig = T.addEventListener;
    T.addEventListener = function (type, fn, opt) {
      if (cap && (type === 'load' || type === 'DOMContentLoaded')) { held.push([T, type, fn]); return; }
      return orig.apply(this, arguments);
    };
    return function () { delete T.addEventListener; if (T.addEventListener !== orig) T.addEventListener = orig; };
  }
  var origInterval = W.setInterval;
  function fire(type) {
    held.forEach(function (h) {
      if (h[1] !== type) return;
      try { var ev = new Event(type); typeof h[2] === 'function' ? h[2].call(h[0], ev) : h[2].handleEvent(ev); } catch (e) { console.error(e); }
    });
  }

  function load(i, end) {
    if (i >= SCRIPTS.length) return end();
    var s = D.createElement('script');
    s.src = src(SCRIPTS[i]);
    s.async = false;
    s.onload = function () {
      // the scene script builds itself in short steps; the next script waits until it has finished
      var p = /app\.js/.test(SCRIPTS[i]) && W.__tcAppP;
      if (p && p.then) p.then(function () { load(i + 1, end); }, abort); else load(i + 1, end);
    };
    s.onerror = abort;
    D.body.appendChild(s);
  }

  // the scene takes over the screen with its own loader, as the original page opens
  var shown = false, ready = false, showing = false;
  function settle() { W.dispatchEvent(new Event('resize')); restore(); if (coarse) tint(); }
  function show() {
    if (done || showing) return;
    showing = true;
    if (W.scrollY) W.scrollTo(0, 0);
    H.classList.add('tc3d-fade');
    root.removeAttribute('aria-hidden');
    root.inert = false;
    setTimeout(function () {
      if (!root.parentNode) return; // given up in the meantime
      if (W.scrollY) W.scrollTo(0, 0);
      H.classList.add('tc3d-on');
      H.classList.remove('tc3d-fade', 'tc3d-hold', 'tc3d-lift');
      W.dispatchEvent(new Event('resize'));
      shown = true; if (ready) settle();
    }, 260);
  }

  /* Phones colour the strip under the browser bars from the page background, not from the 3D scene. While the scene
     is on screen the page background follows the scene's own background (navy, paper, ...), so that strip always
     matches; past the scene the page's own colours come back. */
  function tint() {
    var last = '', queued = false;
    function run() {
      queued = false;
      if (root && !root.__tcRO && W.ResizeObserver) { root.__tcRO = new ResizeObserver(function () { root.__tcH = root.offsetHeight; }); root.__tcRO.observe(root); }
      var c = W.__tcHF, inScene = root && W.scrollY < (root.__tcH || root.offsetHeight) - (W.__tcVH || W.innerHeight || 0) * 0.5;
      var v = c && inScene ? '#' + c.getHexString() : '';
      if (v === last) return;
      last = v;
      H.style.backgroundColor = v; D.body.style.backgroundColor = v;
    }
    function q() { if (!queued) { queued = true; requestAnimationFrame(run); } }
    W.addEventListener('scroll', q, { passive: true });
    var idle; W.addEventListener('scroll', function () { clearTimeout(idle); idle = setTimeout(q, 160); }, { passive: true });
    run(); setTimeout(q, 900);
  }

  /* Back button: the page remembers where you were in the story when you leave it, and a back (or forward) visit
     returns you there under the loader instead of starting again from the top. */
  var KEY = 'tc3d-pos';
  function savePos() {
    try { sessionStorage.setItem(KEY, JSON.stringify({ y: Math.round(W.scrollY), w: W.innerWidth, t: Date.now() })); } catch (e) {}
  }
  W.addEventListener('pagehide', savePos);
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && !/^#/.test(a.getAttribute('href') || '')) savePos();
  }, true);
  function backTarget() {
    try {
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (!nav || nav.type !== 'back_forward') return 0;
      var p = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (!p || Date.now() - p.t > 3600e3 || Math.abs(p.w - W.innerWidth) > 40) return 0;
      return p.y || 0;
    } catch (e) { return 0; }
  }
  function restore() {
    var y = backTarget();
    if (!y) return;
    W.__tcJ = performance.now() + 1500; // the product stepper leaves this jump alone
    var L = W.__tcLenis;
    if (L) { try { L.resize(); } catch (e) {} L.scrollTo(y, { immediate: true, force: true }); }
    else W.scrollTo(0, y);
  }

  // product pages for each product in the products section, in their order
  var PROD = ['/products/window-boxes', '/products/hanger-boxes', '/products/slider-boxes', '/products/sleeve-boxes',
    '/products/bands', '/products/gift-and-rigid-boxes', '/products/food-packaging', '/product-families/corrugated-boxes',
    '/products/cascades', '/products/heat-transfer-labels', '/products/pad-prints', '/products/hang-tags',
    '/products/inlay-cards', '/products/care-labels', '/products/taffeta-labels', '/products/barcode-stickers',
    '/products/tissue-paper', '/products/printed-booklets'];
  W.__tcProdUrl = function (k) { return PROD[k] || '/all-products'; };
  function wire() {
    var sk = D.querySelector('.tc-skipprod'), pd = D.querySelector('.pdrum');
    // shown while the products are on screen
    if (sk && pd) (function loop() {
      if (W.__tcDead) return;
      var vis = pd.style.visibility === 'visible' && +(pd.style.opacity || 0) > 0.5;
      if (vis !== sk.classList.contains('on')) sk.classList.toggle('on', vis);
      setTimeout(loop, 150);
    })();
    if (sk) sk.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var P = W.__tcProd, y = P && P.Y ? P.Y(0.52) : 0;
      if (!y) return;
      W.__tcJ = performance.now() + 1600;
      if (W.__tcLenis) W.__tcLenis.scrollTo(y, { duration: 1.1, force: true }); else W.scrollTo({ top: y, behavior: 'smooth' });
    });
  }

  function start() {
    var restoreW = hook(W), restoreD = hook(D);
    W.setInterval = function () { var id = origInterval.apply(W, arguments); timers.push(id); return id; };
    var guard = setTimeout(abort, 30000);
    show(); // the scene's loader takes over the screen now; its ink animation is the first script, the rest loads behind it
    load(0, function () {
      clearTimeout(guard);
      cap = false; restoreW(); restoreD(); W.setInterval = origInterval;
      fire('DOMContentLoaded'); fire('load');
      wire();
      done = true;
      ready = true; if (shown) settle();
    });
  }

  H.setAttribute('data-assets', B + 'assets/');
  var link = D.createElement('link');
  link.rel = 'stylesheet';
  link.href = STG + 'home3d' + SFX + '.css';
  var cssReady = new Promise(function (res, rej) { link.onload = res; link.onerror = rej; });
  D.head.appendChild(link);

  Promise.all([
    fetch(STG + 'stage' + SFX + '.html').then(function (r) { if (!r.ok) throw 0; return r.text(); }),
    cssReady
  ]).then(function (r) {
    try {
      var pb = D.createElement('div');
      pb.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;contain:strict';
      var pg = D.createElement('div');
      pg.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;visibility:hidden;pointer-events:none;contain:strict';
      D.body.appendChild(pb); D.body.appendChild(pg);
      var rb = pb.getBoundingClientRect(), rg = pg.getBoundingClientRect();
      W.__tcVP = { w: rb.width, h: rb.height, gw: rg.width, gh: rg.height };
      pb.remove(); pg.remove();
    } catch (e) {}
    root = D.createElement('div');
    root.className = 'tc3d-root';
    root.setAttribute('aria-hidden', 'true');
    root.inert = true;
    root.innerHTML = r[0].split('{{B}}').join(B).split('{{Y}}').join(Y).split('{{N}}').join(String(N));
    D.body.insertBefore(root, D.body.firstChild);
    H.classList.add('tc3d');
    /* The opening: the scene's own loader (ink dots gathering into the wordmark) is on screen from the first moment and
       everything heavy happens behind it. A still picture of the scene's first frame lies exactly over the 3D canvas;
       when the live scene has drawn that same frame the picture fades out over it, so the change cannot be seen even
       on a slow device where the loader has already gone. A Back visit returns into the story, so it gets no picture. */
    W.__tcMkPoster = function () {
      var tp = D.querySelector('picture.tc-poster img'), gl = root.querySelector('#gl');
      if (!tp || !gl) return null;
      // the picture taken at the window shape closest to this one (the page's own <picture> can only go by the visible
      // window; the canvas is as tall as the screen with the browser bars away, and that is the shape that counts here)
      var base = (tp.getAttribute('src') || '').replace(/[^\/]+$/, ''), vp = W.__tcVP, r = vp ? { width: vp.gw, height: vp.gh } : gl.getBoundingClientRect();
      var a = (r.width || W.innerWidth) / Math.max(1, r.height || W.innerHeight);
      var T = (vp ? vp.w : W.innerWidth) < 820 ? [['m046', .462], ['m052', .52], ['m060', .6], ['m075', .75]]
        : [['d160', 1.6], ['d178', 1.778], ['d190', 1.9], ['d205', 2.05], ['d225', 2.25]];
      var best = T[0];
      T.forEach(function (t) { if (Math.abs(t[1] - a) < Math.abs(best[1] - a)) best = t; });
      var pl = D.createElement('div'), im = new Image();
      pl.className = 'tc-poster-live';
      im.alt = ''; im.decoding = 'async';
      im.srcset = base + best[0] + '-1x.webp 1x, ' + base + best[0] + '-2x.webp 2x';
      im.src = base + best[0] + '-1x.webp';
      pl.appendChild(im);
      gl.parentNode.insertBefore(pl, gl.nextSibling);
      return pl;
    };
    try { if (!backTarget()) W.__tcMkPoster(); } catch (e) {}
    // the page was slow to get here and the plain wordmark is already showing: the loader starts on the finished wordmark
    W.__tcEarlyOn = EARLY;
    start();
    /* The graphics context is opened now, behind the loader, while the scene's scripts are still downloading, with
       exactly the settings the scene asks for (so the scene picks up this same context instead of opening one later). */
    setTimeout(function () {
      try {
        var cv = root.querySelector('#gl');
        if (cv && !W.__tcBoot) {
          // the window size measured before the stage was added (reading it now would make the browser lay out the new stage)
          var vq = W.__tcVP || {}, P = Math.min(W.devicePixelRatio || 1, W.TC_DPR_CAP || 2);
          var lw = vq.w || W.innerWidth, lh = coarse ? Math.max(vq.gh || 0, vq.h || 0) || W.innerHeight : vq.h || W.innerHeight;
          cv.__tcL = [lw, lh]; cv.width = Math.floor(lw * P); cv.height = Math.floor(lh * P);
        }
        if (cv && !W.__tcBoot) cv.getContext('webgl2', {
          alpha: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false,
          antialias: W.TCAA !== void 0 ? W.TCAA : !W.TC_MOBILE, powerPreference: W.TC_POWER || 'high-performance',
          failIfMajorPerformanceCaveat: false
        });
      } catch (e) {}
    }, 0);
  }).catch(abort);
})();
