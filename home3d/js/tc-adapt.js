/* Phones and tablets: drawing resolution that follows how the device is coping.
   The scene starts at the resolution boot.js picked for this phone's graphics chip. While the scene is moving this
   watches how long frames take: if it keeps missing ~45 frames a second it draws a little less sharp, one small step
   at a time, and when frames come in quickly again it steps back up to the starting sharpness. It never goes above
   the starting value, never more than four small steps below it (2x phones: never below 1.5x, the old setting; never below 1 pixel per screen point), and changes at most once every 2.5 seconds.
   Off with ?adapt=0. */
(function () {
  'use strict';
  var W = window;
  if (W.__tcAdapt || /[?&]adapt=0/.test(location.search)) return;
  W.__tcAdapt = 1;
  var d = W.__tcDbg || {}, pr = d.pr;
  if (!pr || !pr.setPixelRatio) return;
  var TOP = pr.getPixelRatio(), MIN = Math.min(TOP, Math.max(1, TOP - 0.5)), STEP = 0.125;
  var cur = TOP, last = 0, ema = 16.7, slowFor = 0, fastFor = 0, changed = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!last) { last = now; return; }
    var dt = now - last; last = now;
    // a gap this long is a paused loop or a hidden tab, not a slow frame
    if (dt > 250 || !W.__tcRevealAt || now < W.__tcRevealAt + 3000 || W.__tcHold || document.hidden) { slowFor = fastFor = 0; return; }
    ema += (dt - ema) * 0.1;
    if (ema > 22) { slowFor += dt; fastFor = 0; } else if (ema < 17.5) { fastFor += dt; slowFor = 0; } else { slowFor = fastFor = 0; }
    if (now - changed < 2500) return;
    if (slowFor > 1200 && cur > MIN + 0.01) {
      cur = Math.max(MIN, cur - STEP); pr.setPixelRatio(cur); changed = now; slowFor = 0; ema = 16.7;
    } else if (fastFor > 4000 && cur < TOP - 0.01) {
      cur = Math.min(TOP, cur + STEP); pr.setPixelRatio(cur); changed = now; fastFor = 0;
    }
    W.__tcDpr = cur;
  }
  requestAnimationFrame(frame);
})();
