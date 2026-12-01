/* Hero background on one layer.
   Behind the 3D scene the hero has five large soft colour fields and the floor/horizon drawing. As separate
   page layers the browser had to blend each of them over the full screen on every frame, which is what held the
   hero under 60 frames a second on large screens. Here the same shapes, colours and motion are drawn into one
   canvas, so the browser blends one layer instead of seven. The look is unchanged; the 3D scene is not touched.
   If anything here is not supported or fails, the original layers stay exactly as they were. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement;
  if (W.__tcBgc) return; W.__tcBgc = 1;

  function bez(x1, y1, x2, y2) { // CSS cubic-bezier easing
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var t = x, i, a, d;
      for (i = 0; i < 8; i++) {
        a = ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t - x;
        d = (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;
        if (Math.abs(a) < 1e-5 || !d) break; t -= a / d;
      }
      t = Math.max(0, Math.min(1, t));
      return ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
    };
  }
  var easeIO = bez(.42, 0, .58, 1), easeGl = bez(.45, 0, .3, 1);
  // the same drift the stylesheet gives each colour field: seconds, x and y in vmax, turn in degrees, scale
  var DRIFT = { b1: [34, 14, 8, 0, 1.12], b2: [46, -12, 10, 40, 1.15], b3: [40, -10, 12, 0, .9], b4: [26, 18, -3, 0, 1.2] };
  var EXT = [-1620, 530, 3420, 1830]; // everything the drawing contains, in its own units
  // The floor drawing can be drawn into the same canvas too (W.TC_BGC_FX = true). On the laptops measured that was no
  // faster than leaving it as its own layer, so by default only the five colour fields are merged.
  var FX = !!W.TC_BGC_FX;

  function start() {
    var bg = D.querySelector('.tc3d-root .tc-bg'); if (!bg) return;
    var fxw = bg.querySelector('.tc-fxw'), svg = fxw && fxw.querySelector('svg'); if (!svg) return;
    if (getComputedStyle(bg).display === 'none') return;
    var probe = D.createElement('canvas').getContext('2d');
    if (!probe || typeof probe.filter !== 'string' || !W.createImageBitmap || !W.Path2D || !W.XMLSerializer) return;

    var still = W.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    var cv = D.createElement('canvas'); cv.className = 'tc-bgc'; cv.setAttribute('aria-hidden', 'true');
    var cx = cv.getContext('2d'), off = D.createElement('canvas'), ox = off.getContext('2d');
    var blobs = [].slice.call(bg.querySelectorAll('.tc-blob')), info = [];
    var warmEl = svg.querySelector('.tc-warm'), bloomEl = svg.querySelector('.tc-bloom'), glintEl = svg.querySelector('.tc-glint');
    var defs = svg.querySelector('defs'); if (!warmEl || !bloomEl || !glintEl || !defs) return;
    var ser = new XMLSerializer(), defsXml = ser.serializeToString(defs);
    var glintPath = new Path2D(glintEl.getAttribute('d')), glintLen = 0;
    try { glintLen = glintEl.getTotalLength(); } catch (e) {}
    if (!(glintLen > 0)) return;

    // the drawing in four still parts (the glint line is drawn live): below the warm glow, the glow, above it, the bloom
    var below = '', mid = '', n, c, g, past = false;
    for (n = svg.firstElementChild; n; n = n.nextElementSibling) {
      if (n === defs || n === bloomEl) continue;
      if (n === warmEl) { past = true; continue; }
      c = n.cloneNode(true);
      g = c.querySelector && c.querySelector('.tc-glint'); if (g) g.parentNode.removeChild(g);
      if (past) mid += ser.serializeToString(c); else below += ser.serializeToString(c);
    }
    var warmXml = warmEl.innerHTML, bloomXml = bloomEl.innerHTML;

    var Wd = 0, Ht = 0, dpr = 1, vm = 1, parts = null, building = false, live = false, t0 = performance.now();
    var blobAt = 0, blobKey = '', drawnAt = 0, drawnPose = [1e9, 0, 0], drawnKey = '';
    var ph = { b1: 0, b2: 0, b3: 0, b4: 0, warm: 0, bloom: 1300, glint: 0 }; // where each motion was when this took over (ms)

    // start pose, held until the loader has lifted (see boot.js): every drift at its beginning
    W.__tcBgcSync = function () { ph.b1 = ph.b2 = ph.b3 = ph.b4 = 0; ph.warm = 0; ph.bloom = 1300; ph.glint = 0; t0 = performance.now(); };
    function animTime(el) {
      try { var a = el.getAnimations && el.getAnimations()[0]; if (a && a.currentTime != null) return +a.currentTime; } catch (e) {}
      return null;
    }
    function measure() {
      Wd = bg.clientWidth; Ht = bg.clientHeight; dpr = Math.min(W.devicePixelRatio || 1, 3);
      vm = Math.max(W.innerWidth, W.innerHeight) / 100;
      var cs = FX ? dpr : 1, pw = Math.max(2, Math.round(Wd * cs)), phh = Math.max(2, Math.round(Ht * cs));
      if (cv.width !== pw || cv.height !== phh) { cv.width = pw; cv.height = phh; }
      var bw = Math.max(2, Math.round(Wd)), bh = Math.max(2, Math.round(Ht));
      if (off.width !== bw || off.height !== bh) { off.width = bw; off.height = bh; }
      blobAt = 0;
      info = blobs.map(function (b) {
        var m = getComputedStyle(b).backgroundImage.match(/rgba?\(([^)]+)\)/), p = m ? m[1].split(',').map(Number) : [0, 0, 0, 0];
        var k = (b.className.match(/\bb[1-4m]\b/) || [''])[0];
        return { k: k, l: b.offsetLeft, t: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight,
          c0: 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + (p[3] === undefined ? 1 : p[3]) + ')', c1: 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',0)' };
      });
    }
    function pose() { // where the scene has put the drawing this frame
      var m = (fxw.style.transform || '').match(/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px[^)]*\)\s*scale\(\s*([\d.]+)\s*\)/);
      return m ? [+m[1], +m[2], +m[3]] : [0, 0, 1];
    }
    function raster(inner, x, y, w, h, rs) {
      var pw = Math.max(1, Math.ceil(w * rs)), phh = Math.max(1, Math.ceil(h * rs)); w = pw / rs; h = phh / rs;
      var xml = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + pw + '" height="' + phh +
        '" viewBox="' + x + ' ' + y + ' ' + w + ' ' + h + '">' + defsXml + inner + '</svg>';
      var img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
      return img.decode().then(function () { return createImageBitmap(img); }).then(function (bmp) { return { bmp: bmp, x: x, y: y, w: w, h: h }; });
    }
    function region(p) { // the part of the drawing the screen can show, with room to move
      var k = p[2] || 1, x0 = -p[0] / k, y0 = -p[1] / k, x1 = (Wd - p[0]) / k, y1 = (Ht - p[1]) / k, px = (x1 - x0) * .14, py = (y1 - y0) * .14;
      x0 = Math.max(EXT[0], Math.floor(x0 - px)); y0 = Math.max(EXT[1], Math.floor(y0 - py));
      x1 = Math.min(EXT[2], Math.ceil(x1 + px)); y1 = Math.min(EXT[3], Math.ceil(y1 + py));
      return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)];
    }
    function covers(p) {
      if (!parts) return false;
      var k = p[2] || 1, r = parts.r, x0 = Math.max(EXT[0], -p[0] / k), y0 = Math.max(EXT[1], -p[1] / k),
        x1 = Math.min(EXT[2], (Wd - p[0]) / k), y1 = Math.min(EXT[3], (Ht - p[1]) / k);
      return parts.dpr === dpr && Math.abs(k / parts.k - 1) < .06 && x0 >= r[0] - .5 && y0 >= r[1] - .5 && x1 <= r[0] + r[2] + .5 && y1 <= r[1] + r[3] + .5;
    }
    function build() {
      if (building) return; building = true;
      var p = pose(), r = region(p), rs = p[2] * dpr;
      rs = Math.min(rs, 8192 / r[2], 8192 / r[3], 4);
      Promise.all([
        raster(below, r[0], r[1], r[2], r[3], rs), raster(mid, r[0], r[1], r[2], r[3], rs),
        raster(warmXml, -184, 580, 1648, 228, rs), raster(bloomXml, 386, 556, 528, 228, rs)
      ]).then(function (a) {
        if (parts) [parts.a, parts.m, parts.w, parts.b].forEach(function (o) { try { o.bmp.close(); } catch (e) {} });
        parts = { a: a[0], m: a[1], w: a[2], b: a[3], r: r, k: p[2], dpr: dpr };
        building = false;
        if (!live) takeOver();
      }).catch(function () { building = false; if (!live) W.__tcBgc = -1; });
    }
    function takeOver() {
      var now = performance.now(), t;
      blobs.forEach(function (b, i) { t = animTime(b); if (t != null && info[i] && ph[info[i].k] !== undefined) ph[info[i].k] = t; });
      t = animTime(warmEl); if (t != null) ph.warm = t;
      t = animTime(bloomEl); if (t != null) ph.bloom = t;
      t = animTime(glintEl); if (t != null) ph.glint = t;
      t0 = now; live = true;
      bg.appendChild(cv); // after the drawing, which must stay the first child
      draw(now);
      H.classList.add('tc-bgc'); if (FX) H.classList.add('tc-bgc-fx');
    }
    function pulse(ms, dur) { // 0 at rest, 1 at the peak, eased both ways, as the stylesheet's keyframes do
      if (still) return 0;
      var p = (ms / 1000 / dur) % 1; if (p < 0) p += 1;
      return p < .5 ? easeIO(p * 2) : 1 - easeIO((p - .5) * 2);
    }
    function glow(o, e, alpha, ux, uy) {
      cx.save();
      cx.globalAlpha = Math.max(0, Math.min(1, alpha));
      if (e > .0005) {
        cx.filter = 'brightness(' + (1 + .18 * e).toFixed(4) + ')';
        cx.translate(ux, uy); cx.scale(1 + .06 * e, 1 + .12 * e); cx.translate(-ux, -uy);
      }
      cx.drawImage(o.bmp, o.x, o.y, o.w, o.h);
      cx.restore();
    }
    function draw(now) {
      var el = now - t0, i, o, d, e, f, it, gx, gy, gr, gs, grad, s;
      // colour fields, at one canvas pixel per CSS pixel (they are soft, wide gradients), then scaled up.
      // They drift a few pixels a second, so they are repainted ten times a second (at once when the cursor light moves).
      var mk = bg.style.getPropertyValue('--bx') + '|' + bg.style.getPropertyValue('--by');
      var fresh = now - blobAt >= 100 || mk !== blobKey || !blobAt;
      if (!FX) { if (!fresh) return; ox = cx; off = cv; }
      if (fresh) { blobAt = now; blobKey = mk; ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, off.width, off.height); }
      for (i = 0; fresh && i < info.length; i++) {
        o = info[i]; d = DRIFT[o.k]; gx = 0; gy = 0; gr = 0; gs = 1;
        if (d) {
          if (!still) {
            f = (ph[o.k] + el) / 1000 / d[0]; it = Math.floor(f); f -= it; if (it % 2) f = 1 - f; e = easeIO(f);
            gx = d[1] * vm * e; gy = d[2] * vm * e; gr = d[3] * Math.PI / 180 * e; gs = 1 + (d[4] - 1) * e;
          }
        } else if (o.k === 'bm') {
          gx = parseFloat(bg.style.getPropertyValue('--bx')); if (isNaN(gx)) gx = W.innerWidth * .5;
          gy = parseFloat(bg.style.getPropertyValue('--by')); if (isNaN(gy)) gy = W.innerHeight * .4;
        }
        s = off.width / Wd;
        ox.setTransform(s, 0, 0, off.height / Ht, 0, 0);
        ox.translate(o.l + o.w / 2 + gx, o.t + o.h / 2 + gy);
        if (gr) ox.rotate(gr);
        ox.scale(gs * o.w / 2, gs * o.h / 2);
        grad = ox.createRadialGradient(0, 0, 0, 0, 0, 1); grad.addColorStop(0, o.c0); grad.addColorStop(1, o.c1);
        ox.fillStyle = grad; ox.fillRect(-1, -1, 2, 2);
      }
      if (!FX) return;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.filter = 'none';
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(off, 0, 0, cv.width, cv.height);
      if (!parts) return;
      // the floor, horizon, hill and golden line, placed where the scene's camera puts them
      var p = pose(), k = p[2], sx = cv.width / Wd, sy = cv.height / Ht;
      cx.setTransform(sx * k, 0, 0, sy * k, sx * p[0], sy * p[1]);
      var react = parseFloat(bg.style.getPropertyValue('--react')); if (isNaN(react)) react = 0;
      cx.drawImage(parts.a.bmp, parts.a.x, parts.a.y, parts.a.w, parts.a.h);
      glow(parts.w, pulse(ph.warm + el, 6), .82 + react * .35, 640, 694);
      cx.drawImage(parts.m.bmp, parts.m.x, parts.m.y, parts.m.w, parts.m.h);
      // the glint that runs along the golden line
      var go = .75, gd = 0, q;
      if (!still) {
        q = ((ph.glint + el) / 7500) % 1; if (q < 0) q += 1;
        gd = q < .88 ? 1170 * (1 - easeGl(q / .88)) : 0;
        go = q < .15 ? .9 * easeGl(q / .15) : q < .7 ? .9 : q < .88 ? .9 * (1 - easeGl((q - .7) / .18)) : 0;
      }
      if (go > .003) {
        cx.save(); cx.globalAlpha = go; cx.strokeStyle = '#ffe4c4'; cx.lineWidth = 2; cx.lineCap = 'round';
        cx.setLineDash([70 * glintLen / 1000, 1100 * glintLen / 1000]); cx.lineDashOffset = gd * glintLen / 1000;
        cx.stroke(glintPath); cx.restore();
      }
      glow(parts.b, pulse(ph.bloom + el, 4.6), .7 + react * .5, 650, 670);
    }

    // draw after the scene has placed the drawing for this frame, so both move together
    var lastScene = -1, flipAt = 0;
    function frame(now) {
      var again = true;
      try {
        var hidden = D.hidden || parseFloat(bg.style.opacity) < .004;
        if (!hidden) {
          var p = pose();
          if (FX && !covers(p)) build();
          if (live && !W.__tcBgcOff && !FX) draw(now);
          else if (live && !W.__tcBgcOff) {
            var key = bg.style.getPropertyValue('--bx') + '|' + bg.style.getPropertyValue('--by') + '|' + bg.style.getPropertyValue('--react') + '|' + cv.width + 'x' + cv.height + (parts ? parts.k : 0);
            if (now - drawnAt >= (FX ? 30 : 100) || key !== drawnKey || Math.abs(p[0] - drawnPose[0]) > .12 || Math.abs(p[1] - drawnPose[1]) > .12 || Math.abs(p[2] - drawnPose[2]) > .00008) {
              drawnAt = now; drawnPose = p; drawnKey = key; draw(now);
            }
          }
          var dbg = W.__tcDbg, sf = dbg && dbg.pr && dbg.pr.info ? dbg.pr.info.render.frame : -1;
          if (FX && live && sf >= 0 && sf === lastScene && now - flipAt > 1000 && !W.__tcHold && !W.__tcSkip) {
            flipAt = now; again = false; setTimeout(function () { requestAnimationFrame(frame); }, 0);
          }
          lastScene = sf;
        }
      } catch (e) {}
      if (again) requestAnimationFrame(frame);
    }
    var rz = 0;
    W.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { try { measure(); } catch (e) {} }, 120); });
    measure();
    if (!FX) takeOver();
    requestAnimationFrame(frame);
  }

  function boot() { try { start(); } catch (e) { W.__tcBgc = -1; } }
  // the stage (and with it the background) is put on the page by the scene's start-up; wait for it
  (function wait(n) {
    if (D.querySelector('.tc3d-root .tc-bg svg')) return boot();
    if (n < 200) setTimeout(function () { wait(n + 1); }, 100);
  })(0);
})();
