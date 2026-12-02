"""Round 66 patch for home3d/boot.js: start-up work in slices of a few ms (owner items 1-5)."""
import sys
P = sys.argv[1]
s = open(P, encoding='utf-8').read()
def rep(old, new):
    global s
    assert s.count(old) == 1, old[:80]
    s = s.replace(old, new)

HELPERS = r'''
  /* Start-up work is cut into short slices so a slow phone never freezes for long while the scene gets ready.
     __tcSlices runs a list of small jobs, a few milliseconds' worth per turn, and yields to the browser in between. */
  var post = (function () {
    if (typeof MessageChannel === 'undefined') return function (f) { setTimeout(f, 0); };
    var q = [], ch = new MessageChannel();
    ch.port1.onmessage = function () { var f = q.shift(); if (f) f(); };
    return function (f) { q.push(f); ch.port2.postMessage(0); };
  })();
  W.__tcPost = post;
  var BUDGET = function () { return W.__tcSlice || 5; };
  W.__tcSlices = function (jobs, done) {
    var i = 0;
    (function run() {
      var s0 = performance.now();
      while (i < jobs.length && performance.now() - s0 < BUDGET()) { try { jobs[i](); } catch (e) {} i++; }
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
    var objs = [], mats = new Set(), fin = false;
    var done = function () { if (fin) return; fin = true; try { cb(); } catch (e) {} };
    try {
      sc.traverse(function (o) { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) objs.push(o); });
    } catch (e) { return done(); }
    var one = function (o) {
      var ch = o.children; o.children = [];
      try {
        pr.compile(o, cam, sc).forEach(function (m) {
          mats.add(m);
          if (m.transparent && m.side === 2 && !m.forceSinglePass) {
            m.side = 1; m.needsUpdate = true; pr.compile(o, cam, sc);
            m.side = 0; m.needsUpdate = true; pr.compile(o, cam, sc);
            m.side = 2; m.needsUpdate = true;
          }
        });
      } catch (e) {}
      o.children = ch;
    };
    W.__tcSlices(objs.map(function (o) { return function () { one(o); }; }), function () {
      var t0 = performance.now();
      (function poll() {
        var wait = false;
        mats.forEach(function (m) {
          var p = pr.properties.get(m).currentProgram;
          if (!p || p.isReady()) mats.delete(m); else wait = true;
        });
        if (!wait || performance.now() - t0 > 4000) return done();
        setTimeout(poll, 16);
      })();
    });
  };
'''
rep("  W.TC3D_BASE = B; W.TC3D_YEAR = Y;\n", HELPERS + "  W.TC3D_BASE = B; W.TC3D_YEAR = Y;\n")

a = s.index('  /* The scene\'s very first drawing hands every shape to the graphics card.')
b = s.index('  W.__tcWarm = function (doneCb) {')
PRE = r'''  /* Before the scene is shown (behind the poster and loader) everything the first frame would otherwise do at once is
     done ahead, in slices of a few milliseconds:
     1. every picture is handed to the graphics card, one per slice;
     2. the shadow shaders (depth and soft-shadow blur) are linked in the driver's own threads, against a target of the
        same kind as the shadow map, so the first shadow does not wait for them;
     3. each linked program is asked once for its inputs (that question waits for the link, so it is asked when ready);
     4. every shape is sent to the graphics card, a few per slice, drawn into a 4 pixel corner;
     5. one full drawing, shadows included, still into the corner, so the first visible frame has nothing new to do. */
  W.__tcPre = function (doneCb) {
    var d = W.__tcDbg || {}, pr = d.pr, sc = d.an, cam = d.Bi, ms = [], fin = false, sm = pr && pr.shadowMap, au;
    var end = function () {
      if (fin) return; fin = true;
      ms.forEach(function (o) { o.visible = true; });
      try { pr.setRenderTarget(null); pr.setScissorTest(false); if (sm) { sm.autoUpdate = au; sm.needsUpdate = true; } } catch (e) {}
      try { doneCb(); } catch (e) {}
    };
    try {
      if (!pr || !sc || !cam) return end();
      setTimeout(end, 6000); // never hold the opening for this
      sc.traverseVisible(function (o) { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) ms.push(o); });
      // 1. pictures
      var KEYS = ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap'], seen = {}, texJobs = [];
      sc.traverse(function (o) {
        var mm = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        mm.forEach(function (m) { KEYS.forEach(function (k) {
          var t = m[k], im = t && t.image;
          if (t && im && !seen[t.uuid] && t.version > 0 && (im.width || im.videoWidth) && im.complete !== false && !t.isVideoTexture) {
            seen[t.uuid] = 1; texJobs.push(function () { pr.initTexture(t); });
          }
        }); });
      });
      // 2. shadow shaders
      var light = null;
      sc.traverseVisible(function (o) { if (!light && o.isLight && o.castShadow && o.shadow) light = o; });
      var sx = sm && sm.__tc, shJobs = [], shMats = [], tmpRT = null;
      if (sm && sm.enabled && light && sx && light.shadow.map === null) {
        var RT = null;
        sc.traverse(function (o) { if (!RT && o.isMesh && o.material && o.material.isMeshDepthMaterial === false) {} });
        try { RT = pr.getRenderTarget() && pr.getRenderTarget().constructor; } catch (e) {}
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
          var T = (function () { var c = null; try { c = light.shadow.constructor && W.__tcRTClass; } catch (e) {} return c; })();
          tmpRT = W.__tcRTClass ? new W.__tcRTClass(1, 1) : null;
          if (tmpRT) pr.setRenderTarget(tmpRT);
        });
        shJobs.push(function () { pr.setRenderTarget(null); });
      }
      // 4. shapes, a few per job, drawn into the corner with shadows off
      var geoJobs = [];
      for (var gi = 0; gi < ms.length; gi += 3) (function (b) {
        geoJobs.push(function () {
          b.forEach(function (o) { o.visible = true; });
          pr.render(sc, cam);
          b.forEach(function (o) { o.visible = false; });
        });
      })(ms.slice(gi, gi + 3));
      ms.forEach(function (o) { o.visible = false; });
      pr.setScissor(0, 0, 4, 4); pr.setScissorTest(true);
      if (sm) { au = sm.autoUpdate; sm.autoUpdate = false; sm.needsUpdate = false; }
      var ready = function (list, cb) {
        var t0 = performance.now();
        (function poll() {
          var wait = list.some(function (m) { var p = pr.properties.get(m).currentProgram; return p && !p.isReady(); });
          if (!wait || performance.now() - t0 > 2500) return cb();
          setTimeout(poll, 16);
        })();
      };
      var asked = function () {
        // 3. every linked program asked once for its inputs, one per job
        var pj = [];
        (pr.info.programs || []).forEach(function (p) { if (!p.__tcAsked && p.isReady()) pj.push(function () { p.__tcAsked = 1; p.getUniforms(); p.getAttributes(); }); });
        return pj;
      };
      W.__tcSlices(texJobs.concat(shJobs), function () {
        ready(shMats, function () {
          W.__tcSlices(asked().concat(geoJobs), function () {
            // 5. one full drawing into the corner, shadows included
            W.__tcSlices([function () {
              ms.forEach(function (o) { o.visible = true; });
              if (sm) sm.needsUpdate = true;
              pr.render(sc, cam);
              ms.forEach(function (o) { o.visible = false; });
            }].concat(asked()), end);
          });
        });
      });
    } catch (e) { end(); }
  };

'''
s = s[:a] + PRE + s[b:]

# __tcWarm stage 2: the shader pass after the photos also goes object by object
rep("try { pr.compileAsync(sc, cam).then(nx, nx); } catch (e) { nx(); }",
    "try { W.__tcCompileA ? W.__tcCompileA(pr, sc, cam, nx) : pr.compileAsync(sc, cam).then(nx, nx); } catch (e) { nx(); }")
# __tcWarm stage 1: one picture per slice (it was as many as fit in 5 ms, but one picture can take far longer)
rep("while (ti < texs.length && performance.now() - s0 < 5) { try { pr.initTexture(texs[ti]); } catch (e) {} ti++; }",
    "if (ti < texs.length && performance.now() - s0 < 5) { try { pr.initTexture(texs[ti]); } catch (e) {} ti++; }")

# poster: the shape of the 3D canvas is measured with a tiny fixed box before the stage is added (measuring the
# canvas itself forced the browser to lay out the whole new stage in the same task)
rep("    root = D.createElement('div');\n    root.className = 'tc3d-root';",
    "    try {\n      var pb = D.createElement('div');\n      pb.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;contain:strict';\n      var pg = D.createElement('div');\n      pg.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;visibility:hidden;pointer-events:none;contain:strict';\n      D.body.appendChild(pb); D.body.appendChild(pg);\n      var rb = pb.getBoundingClientRect(), rg = pg.getBoundingClientRect();\n      W.__tcVP = { w: rb.width, h: rb.height, gw: rg.width, gh: rg.height };\n      pb.remove(); pg.remove();\n    } catch (e) {}\n    root = D.createElement('div');\n    root.className = 'tc3d-root';")
rep("var base = (tp.getAttribute('src') || '').replace(/[^\\/]+$/, ''), r = gl.getBoundingClientRect();",
    "var base = (tp.getAttribute('src') || '').replace(/[^\\/]+$/, ''), vp = W.__tcVP, r = vp ? { width: vp.gw, height: vp.gh } : gl.getBoundingClientRect();")

# graphics context opened behind the loader, with the canvas already at its final size (so the scene's first
# setSize and setPixelRatio find nothing to change and the drawing buffer is allocated once, here)
rep("        if (cv && !W.__tcBoot) cv.getContext('webgl2', {",
    "        if (cv && !W.__tcBoot) {\n          var P = Math.min(W.devicePixelRatio || 1, W.TC_DPR_CAP || 2), lw = W.innerWidth, lh = W.innerHeight;\n          cv.__tcL = [lw, lh]; cv.width = Math.floor(lw * P); cv.height = Math.floor(lh * P);\n        }\n        if (cv && !W.__tcBoot) cv.getContext('webgl2', {")
open(P, 'w', encoding='utf-8').write(s)
print('ok')
