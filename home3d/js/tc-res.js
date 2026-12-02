/* Drawing resolution that follows what the scene is doing, without ever resizing the canvas.
   - At rest the scene is drawn straight to the screen at its full sharpness, exactly as before.
   - During the opening (until 2.7 s after the loader lifts) and while the page scrolls, it is drawn into a smaller
     off-screen picture with the same colour handling and edge smoothing, which is then stretched onto the screen.
     The moment scrolling settles the next frame is drawn sharp again.
   - The off-screen picture keeps one size; when frames are still slow it draws into a smaller part of it, so nothing
     is reallocated while the page moves.
   - Phones and tablets: on smaller devices (4 GB memory or less, or 6 cores or less) the soft shadows use fewer
     blur samples.
   Off with ?res=0. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__tcRes || /[?&]res=0/.test(location.search)) return;
  function start(tries) {
    var d = W.__tcDbg;
    if (!d || !d.pr || !d.an || !d.Bi) { if (tries < 300) setTimeout(function () { start(tries + 1); }, 100); return; }
    if (W.__tcRes) return; W.__tcRes = 1;
    var pr = d.pr, sc = d.an, cam = d.Bi, gl = pr.getContext();
    if (!gl || typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return;
    var touch = !!(W.TC_MOBILE || D.documentElement.classList.contains('tc3d-touch') || matchMedia('(pointer:coarse)').matches);
    var MAXS = W.TC_MOBILE ? 0.72 : (touch ? 0.75 : 0.75), MINS = 0.5;
    var s = MAXS, RT = null, rt = null, prog = null, vao = null, uR = null, uT = null, rtW = 0, rtH = 0;
    var aa = W.TC_RES_AA !== void 0 ? !!W.TC_RES_AA : !!(gl.getContextAttributes() || {}).antialias;
    // the render-target class: taken from the shadow map three.js already made (no second copy of the library)
    function findRT() {
      var c = null;
      sc.traverse(function (o) { if (!c && o.shadow && o.shadow.map && o.shadow.map.isWebGLRenderTarget) c = o.shadow.map.constructor; });
      return c;
    }
    function sh(type, src) { var x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; }
    function makeBlit() {
      var p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 p;uniform vec4 R;out vec2 v;void main(){v=R.xy+(p*.5+.5)*R.zw;gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;uniform sampler2D T;in vec2 v;out vec4 o;void main(){o=texture(T,v);}'));
      gl.bindAttribLocation(p, 0, 'p');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
      prog = p; uR = gl.getUniformLocation(p, 'R'); uT = gl.getUniformLocation(p, 'T');
      vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      pr.resetState();
      return true;
    }
    function ensure() {
      var bw = gl.drawingBufferWidth, bh = gl.drawingBufferHeight;
      var w = Math.max(1, Math.ceil(bw * MAXS)), h = Math.max(1, Math.ceil(bh * MAXS));
      if (rt && w === rtW && h === rtH) return true;
      if (!RT) RT = findRT();
      if (!RT) return false;
      if (!prog && !makeBlit()) return false;
      if (rt) rt.setSize(w, h);
      else {
        rt = new RT(w, h, { samples: aa ? 4 : 0, depthBuffer: true, stencilBuffer: false });
        // same output path as the screen: tone mapping and sRGB encoding happen in the scene's own shaders, so the
        // same compiled programs are used and the colours are identical; stored as plain 8-bit like the canvas
        rt.isXRRenderTarget = true;
        rt.texture.colorSpace = pr.outputColorSpace;
        rt.texture.internalFormat = 'RGBA8';
        rt.texture.generateMipmaps = false;
      }
      rtW = w; rtH = h;
      return true;
    }
    function blit(vw, vh) {
      var tex = pr.properties.get(rt.texture).__webglTexture;
      if (!tex) return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST);
      gl.colorMask(true, true, true, true);
      gl.useProgram(prog); gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uT, 0); gl.uniform4f(uR, 0, 0, vw / rtW, vh / rtH);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
      pr.resetState();
      return true;
    }

    // when to draw at the lower resolution
    var lastScroll = -1e9, lastY = null, lastT = 0;
    addEventListener('scroll', function () { lastScroll = performance.now(); }, { passive: true });
    function moving(now) {
      var rv = W.__tcRevealAt;
      if (!rv || now < rv + 2700) return true; // the opening (and the hidden frames before it)
      if (touch) return now - lastScroll < 180;
      // laptops and desktops: only while the page scrolls fast, as before; sharp again once it has settled
      var L = W.__tcLenis, y = L && typeof L.animatedScroll === 'number' ? L.animatedScroll : null;
      if (y !== null && lastY !== null && now > lastT && Math.abs(y - lastY) / (now - lastT) * 1000 > 500) dLowUntil = now + 160;
      lastY = y; lastT = now;
      return now < dLowUntil;
    }
    var dLowUntil = 0;

    // frame time while drawing low: if it stays slow, draw into a smaller part of the picture (never below half)
    var lastF = 0, ema = 16.7, slowFor = 0, fastFor = 0, changed = 0;
    function adapt(now) {
      if (!lastF || now - lastF > 250) { lastF = now; return; }
      var dt = now - lastF; lastF = now;
      ema += (dt - ema) * 0.15;
      if (ema > 24) { slowFor += dt; fastFor = 0; } else if (ema < 17.5) { fastFor += dt; slowFor = 0; } else { slowFor = fastFor = 0; }
      if (now - changed < 600) return;
      if (slowFor > 400 && s > MINS + 0.01) { s = Math.max(MINS, s - 0.08); changed = now; slowFor = 0; }
      else if (fastFor > 1500 && s < MAXS - 0.01) { s = Math.min(MAXS, s + 0.08); changed = now; fastFor = 0; }
    }

    if (touch && (W.TC_LOWDEV)) {
      sc.traverse(function (o) { if (o.shadow && typeof o.shadow.blurSamples === 'number') o.shadow.blurSamples = Math.min(o.shadow.blurSamples, 4); });
    }

    var orig = pr.render, ok = true, sharpT = 0;
    // if the loop goes quiet right after a lower-resolution frame (nothing moves any more), draw that same still
    // frame once more at full sharpness, so the scene never rests soft
    function sharpen() {
      sharpT = 0;
      if (!W.__tcLow) return;
      var now = performance.now();
      if (moving(now)) { sharpT = setTimeout(sharpen, 120); return; }
      try { var h = W.__tcEV && W.__tcEV(); pr.render(sc, cam); if (h) h.forEach(function (o) { o.visible = true; }); } catch (e) {}
    }
    pr.render = function (scene, camera) {
      if (!ok || scene !== sc || camera !== cam || pr.getRenderTarget() !== null || pr.xr && pr.xr.isPresenting) return orig.call(pr, scene, camera);
      var now = performance.now();
      if (!moving(now)) { lastF = 0; W.__tcLow = 0; return orig.call(pr, scene, camera); }
      clearTimeout(sharpT); sharpT = setTimeout(sharpen, 200);
      try {
        if (!ensure()) { ok = false; return orig.call(pr, scene, camera); }
        adapt(now);
        var vw = Math.max(1, Math.round(gl.drawingBufferWidth * s)), vh = Math.max(1, Math.round(gl.drawingBufferHeight * s));
        rt.viewport.set(0, 0, vw, vh); rt.scissor.set(0, 0, vw, vh); rt.scissorTest = false;
        pr.setRenderTarget(rt);
        orig.call(pr, scene, camera);
        pr.setRenderTarget(null);
        if (!blit(vw, vh)) { ok = false; return orig.call(pr, scene, camera); }
        W.__tcLow = s;
      } catch (e) {
        ok = false;
        try { pr.setRenderTarget(null); pr.resetState(); } catch (e2) {}
        return orig.call(pr, scene, camera);
      }
    };
  }
  start(0);
})();
