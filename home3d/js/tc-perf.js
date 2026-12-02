/* Frame-time savers for the 3D home. Nothing here changes how a still frame looks.
   1. Shadow map: checked every second frame instead of every frame (the light and the parts move slowly).
   2. While the page is scrolling fast, the scene is drawn at 1.5x instead of 2x pixel density, still edge-smoothed;
      the moment the scroll settles it goes back to full density. Only on screens above 1.5x. Off with ?adpr=0.
   Both hook the scene's own "before render" step, so a change always lands in the same frame it is drawn. */
(function () {
  'use strict';
  var W = window;
  function start(tries) {
    var d = W.__tcDbg, sh = W.__tcSh;
    if (!d || !d.pr || typeof sh !== 'function') { if (tries < 150) setTimeout(function () { start(tries + 1); }, 200); return; }
    if (W.__tcPerf) return; W.__tcPerf = 1;
    var pr = d.pr, n = 0;
    var adaptive = false; // drawing density while scrolling now lives in tc-res.js (no canvas resizing)
    var LOW = 1.5, full = 0, low = false, lastY = null, lastT = 0, fastN = 0, slowSince = 0, lowSince = 0, intro = 0, introEnd = 0;
    W.__tcSh = function () {
      var rv = W.__tcRevealAt, inIntro = rv && performance.now() < rv + 2700;
      if (n++ % (inIntro ? 3 : 2) === 0) sh();
      if (!adaptive) return;
      try {
        var now = performance.now(), L = W.__tcLenis, y = L && typeof L.animatedScroll === 'number' ? L.animatedScroll : null;
        if (y === null) return;
        var cur = pr.getPixelRatio();
        if (!low && cur > LOW + .05) full = cur;
        // the opening: while the light comes up the scene is drawn at 1.5x, then at full density once it has settled
        if (rv && !intro) { intro = 1; introEnd = rv + 2700; if (full > LOW + .05 && !low) { low = true; lowSince = now; slowSince = 0; pr.setPixelRatio(LOW); } }
        if (lastY !== null && now > lastT) {
          var v = Math.abs(y - lastY) / (now - lastT) * 1000; // px per second
          if (!low) {
            fastN = v > 500 ? fastN + 1 : 0;
            if (fastN >= 3 && full > LOW + .05) { low = true; lowSince = now; slowSince = 0; pr.setPixelRatio(LOW); }
          } else if (v < 40) {
            if (!slowSince) slowSince = now;
            if (now - slowSince > 110 && now - lowSince > 250 && now > introEnd) { low = false; fastN = 0; if (full) pr.setPixelRatio(full); }
          } else slowSince = 0;
        }
        lastY = y; lastT = now;
      } catch (e) {}
    };
  }
  start(0);
})();
