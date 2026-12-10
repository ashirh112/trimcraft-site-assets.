/* Loader: ink dots run the nest pattern, then gather into the solid Trimcraft wordmark. */
(function () {
  function uncover(failed) {
    if (failed) document.documentElement.classList.add('no-webgl');
    var el = document.querySelector('.loader');
    if (!el) return;
    el.remove();
    document.body.classList.add('ready');
  }
  /* If the 3D scene never starts, the wordmark must not stay on top of the page. */
  var cap = (window.TC_MOBILE || (window.innerWidth || 1200) < 768) ? 6000 : 9000;
  /* The loader never stays longer than this once the scene's script is running (the page then shows with the still
     picture until the scene is ready). On a slow connection the script may still be downloading: the loader waits
     for it, and only after a further 20 seconds is the scene given up. */
  (function check(n) {
    setTimeout(function () {
      if (!document.querySelector('.loader')) return;
      // the loader's own reveal removes it; this only steps in if that has not happened a while after the wordmark finished
      if (window.__tcInk && !check.at) check.at = n;
      if (window.__tcTL && ((check.at && n - check.at >= 3) || n >= 10)) uncover(false); else if (!window.__tcTL && n >= 20) uncover(true); else check(n + 1);
    }, n ? 1000 : cap);
  })(0);
  window.addEventListener('error', function (ev) {
    var t = ev && ev.target;
    var src = t && t.src || '';
    var msg = (ev && ev.message) || '';
    var appFailed = t && t.tagName === 'SCRIPT' && /app\.js/.test(src);
    var glFailed = /webgl/i.test(msg) || (window.__tcBoot && !window.__tcTL && msg);
    if (appFailed || glFailed) uncover(true);
  }, true);

  var box = document.querySelector('.loader .ink');
  if (!box) return;
  var cv = box.querySelector('canvas'), solid = box.querySelector('.solid');
  var loader = box.closest('.loader');
  window.__tcInk = 0;
  var finished = false;
  function done() {
    if (finished) return; finished = true;
    window.__tcInk = 1;
    solid.style.opacity = 1;
    var T = window.__tcTL;
    if (window.__tcReadyAt && T && T.paused()) T.play();
  }
  var capT = setTimeout(done, (window.TC_MOBILE || (window.innerWidth || 1200) < 768) ? 1200 : 3200);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var quick = !!window.TCQ;
  var pathEl = document.querySelector('#tc-logo path');
  if (reduce || !pathEl || !window.Path2D || window.__tcEarlyOn) { done(); return; }

  var VW = 1485.183, VH = 200;
  var PRE = {"ow": 476, "oh": 64, "s3": "0.0,3.0,6.0,9.0,c.0,f.0,i.0,l.0,o.0,r.0,u.0,x.0,10.0,1f.0,1i.0,1l.0,1o.0,1r.0,1u.0,1x.0,20.0,23.0,26.0,29.0,0.3,3.3,6.3,9.3,c.3,f.3,i.3,l.3,o.3,r.3,u.3,x.3,10.3,13.3,16.3,1l.3,1o.3,1r.3,1u.3,1x.3,20.3,23.3,26.3,29.3,2c.3,2f.3,2i.3,3.6,6.6,9.6,c.6,f.6,i.6,l.6,o.6,r.6,u.6,x.6,10.6,13.6,16.6,19.6,1c.6,1o.6,1r.6,1u.6,1x.6,20.6,23.6,26.6,29.6,2c.6,2f.6,2i.6,2l.6,2o.6,3.9,6.9,9.9,c.9,f.9,i.9,l.9,o.9,r.9,u.9,x.9,10.9,13.9,16.9,19.9,1c.9,1f.9,1r.9,1u.9,1x.9,20.9,23.9,26.9,29.9,2c.9,2f.9,2i.9,2l.9,2o.9,2r.9,6.c,9.c,c.c,f.c,i.c,l.c,o.c,r.c,u.c,x.c,10.c,13.c,16.c,19.c,1c.c,1f.c,1u.c,1x.c,20.c,23.c,26.c,29.c,2c.c,2f.c,2i.c,2l.c,2o.c,2r.c,2u.c,3f.c,3i.c,3l.c,3o.c,3r.c,3u.c,3x.c,40.c,43.c,46.c,49.c,4c.c,4l.c,4o.c,4r.c,4u.c,4x.c,50.c,53.c,56.c,59.c,5c.c,5u.c,5x.c,60.c,63.c,6c.c,6f.c,6i.c,7c.c,7f.c,7i.c,83.c,86.c,89.c,8c.c,8f.c,8i.c,8l.c,8u.c,8x.c,90.c,93.c,96.c,99.c,9c.c,9f.c,9i.c,9l.c,af.c,ai.c,al.c,bc.c,bf.c,bi.c,bl.c,bo.c,br.c,bu.c,bx.c,c0.c,c3.c,c9.c,cc.c,cf.c,ci.c,cl.c,co.c,cr.c,cu.c,cx.c,d0.c,d3.c,d6.c,9.f,c.f,f.f,i.f,l.f,o.f,r.f,u.f,x.f,10.f,13.f,16.f,19.f,1c.f,1f.f,1i.f,1u.f,1x.f,20.f,23.f,26.f,29.f,2c.f,2f.f,2i.f,2l.f,2o.f,2r.f,2u.f,2x.f,3f.f,3i.f,3l.f,3o.f,3r.f,3u.f,3x.f,40.f,43.f,46.f,49.f,4c.f,4l.f,4o.f,4r.f,4u.f,4x.f,50.f,53.f,56.f,59.f,5c.f,5f.f,5u.f,5x.f,60.f,63.f,6c.f,6f.f,6i.f,6l.f,79.f,7c.f,7f.f,7i.f,7x.f,80.f,83.f,86.f,89.f,8c.f,8f.f,8i.f,8l.f,8u.f,8x.f,90.f,93.f,96.f,99.f,9c.f,9f.f,9i.f,9l.f,9o.f,ac.f,af.f,ai.f,al.f,ao.f,b9.f,bc.f,bf.f,bi.f,bl.f,bo.f,br.f,bu.f,bx.f,c0.f,c3.f,c9.f,cc.f,cf.f,ci.f,cl.f,co.f,cr.f,cu.f,cx.f,d0.f,d3.f,d6.f,c.i,f.i,i.i,l.i,o.i,r.i,u.i,x.i,10.i,13.i,16.i,19.i,1c.i,1f.i,1i.i,1x.i,20.i,23.i,26.i,29.i,2c.i,2f.i,2i.i,2l.i,2o.i,2r.i,2u.i,2x.i,3f.i,3i.i,3l.i,3o.i,3r.i,3u.i,3x.i,40.i,43.i,46.i,49.i,4c.i,4l.i,4o.i,4r.i,4u.i,4x.i,50.i,53.i,56.i,59.i,5c.i,5f.i,5i.i,5u.i,5x.i,60.i,63.i,6c.i,6f.i,6i.i,6l.i,79.i,7c.i,7f.i,7i.i,7u.i,7x.i,80.i,83.i,86.i,89.i,8c.i,8f.i,8i.i,8l.i,8u.i,8x.i,90.i,93.i,96.i,99.i,9c.i,9f.i,9i.i,9l.i,9o.i,9r.i,ac.i,af.i,ai.i,al.i,ao.i,b9.i,bc.i,bf.i,bi.i,bl.i,bo.i,br.i,bu.i,bx.i,c0.i,c3.i,c9.i,cc.i,cf.i,ci.i,cl.i,co.i,cr.i,cu.i,cx.i,d0.i,d3.i,d6.i,x.l,10.l,13.l,16.l,19.l,1c.l,1f.l,1i.l,1x.l,20.l,23.l,26.l,29.l,2c.l,3r.l,3u.l,3x.l,40.l,4l.l,4o.l,4r.l,4u.l,5c.l,5f.l,5i.l,5u.l,5x.l,60.l,63.l,6c.l,6f.l,6i.l,6l.l,6o.l,76.l,79.l,7c.l,7f.l,7i.l,7r.l,7u.l,7x.l,80.l,83.l,8u.l,8x.l,90.l,9i.l,9l.l,9o.l,9r.l,a9.l,ac.l,af.l,ai.l,al.l,ao.l,b9.l,bc.l,bf.l,cl.l,co.l,cr.l,x.o,10.o,13.o,16.o,19.o,1c.o,1f.o,1i.o,1x.o,20.o,23.o,26.o,29.o,3r.o,3u.o,3x.o,40.o,4l.o,4o.o,4r.o,4u.o,5c.o,5f.o,5i.o,5u.o,5x.o,60.o,63.o,6c.o,6f.o,6i.o,6l.o,6o.o,6r.o,73.o,76.o,79.o,7c.o,7f.o,7i.o,7r.o,7u.o,7x.o,8u.o,8x.o,90.o,9l.o,9o.o,9r.o,a9.o,ac.o,af.o,al.o,ao.o,ar.o,b9.o,bc.o,bf.o,cl.o,co.o,cr.o,x.r,10.r,13.r,16.r,19.r,1c.r,1f.r,1i.r,1x.r,20.r,23.r,26.r,3r.r,3u.r,3x.r,40.r,4l.r,4o.r,4r.r,4u.r,5c.r,5f.r,5i.r,5u.r,5x.r,60.r,63.r,6c.r,6f.r,6i.r,6l.r,6o.r,6r.r,73.r,76.r,79.r,7c.r,7f.r,7i.r,7o.r,7r.r,7u.r,7x.r,8u.r,8x.r,90.r,9i.r,9l.r,9o.r,9r.r,a6.r,a9.r,ac.r,af.r,al.r,ao.r,ar.r,b9.r,bc.r,bf.r,cl.r,co.r,cr.r,x.u,10.u,13.u,16.u,19.u,1c.u,1f.u,1i.u,1x.u,20.u,23.u,26.u,3r.u,3u.u,3x.u,40.u,4l.u,4o.u,4r.u,4u.u,4x.u,50.u,53.u,56.u,59.u,5c.u,5f.u,5i.u,5u.u,5x.u,60.u,63.u,6c.u,6f.u,6i.u,6l.u,6o.u,6r.u,6u.u,70.u,73.u,76.u,79.u,7c.u,7f.u,7i.u,7o.u,7r.u,7u.u,7x.u,8u.u,8x.u,90.u,93.u,96.u,99.u,9c.u,9f.u,9i.u,9l.u,9o.u,9r.u,a6.u,a9.u,ac.u,al.u,ao.u,ar.u,au.u,b9.u,bc.u,bf.u,bi.u,bl.u,bo.u,br.u,bu.u,bx.u,cl.u,co.u,cr.u,x.x,10.x,13.x,16.x,19.x,1c.x,1f.x,1i.x,1x.x,20.x,23.x,26.x,3r.x,3u.x,3x.x,40.x,4l.x,4o.x,4r.x,4u.x,4x.x,50.x,53.x,56.x,59.x,5c.x,5f.x,5u.x,5x.x,60.x,63.x,6c.x,6f.x,6i.x,6l.x,6o.x,6r.x,6u.x,6x.x,70.x,73.x,76.x,7c.x,7f.x,7i.x,7o.x,7r.x,7u.x,7x.x,8u.x,8x.x,90.x,93.x,96.x,99.x,9c.x,9f.x,9i.x,9l.x,9o.x,a6.x,a9.x,ac.x,ao.x,ar.x,au.x,b9.x,bc.x,bf.x,bi.x,bl.x,bo.x,br.x,bu.x,bx.x,cl.x,co.x,cr.x,x.10,10.10,13.10,16.10,19.10,1c.10,1f.10,1i.10,1x.10,20.10,23.10,26.10,3r.10,3u.10,3x.10,40.10,4l.10,4o.10,4r.10,4u.10,4x.10,50.10,53.10,56.10,59.10,5c.10,5u.10,5x.10,60.10,63.10,6c.10,6f.10,6i.10,6o.10,6r.10,6u.10,6x.10,70.10,73.10,76.10,7c.10,7f.10,7i.10,7o.10,7r.10,7u.10,7x.10,8u.10,8x.10,90.10,93.10,96.10,99.10,9c.10,9f.10,9i.10,9l.10,a3.10,a6.10,a9.10,ac.10,ao.10,ar.10,au.10,b9.10,bc.10,bf.10,bi.10,bl.10,bo.10,br.10,bu.10,bx.10,cl.10,co.10,cr.10,x.13,10.13,13.13,16.13,19.13,1c.13,1f.13,1i.13,1x.13,20.13,23.13,26.13,29.13,3r.13,3u.13,3x.13,40.13,4l.13,4o.13,4r.13,4u.13,53.13,56.13,59.13,5c.13,5u.13,5x.13,60.13,63.13,6c.13,6f.13,6i.13,6r.13,6u.13,6x.13,70.13,73.13,7c.13,7f.13,7i.13,7r.13,7u.13,7x.13,8u.13,8x.13,90.13,99.13,9c.13,9f.13,9i.13,a3.13,a6.13,a9.13,ac.13,af.13,ai.13,al.13,ao.13,ar.13,au.13,ax.13,b9.13,bc.13,bf.13,cl.13,co.13,cr.13,x.16,10.16,13.16,16.16,19.16,1c.16,1f.16,1i.16,1x.16,20.16,23.16,26.16,29.16,2c.16,3r.16,3u.16,3x.16,40.16,4l.16,4o.16,4r.16,4u.16,56.16,59.16,5c.16,5f.16,5u.16,5x.16,60.16,63.16,6c.16,6f.16,6i.16,6u.16,6x.16,70.16,7c.16,7f.16,7i.16,7r.16,7u.16,7x.16,80.16,83.16,8u.16,8x.16,90.16,9c.16,9f.16,9i.16,9l.16,a0.16,a3.16,a6.16,a9.16,ac.16,af.16,ai.16,al.16,ao.16,ar.16,au.16,ax.16,b9.16,bc.16,bf.16,cl.16,co.16,cr.16,x.19,10.19,13.19,16.19,19.19,1c.19,1f.19,1i.19,1x.19,20.19,23.19,26.19,29.19,2c.19,2f.19,2i.19,2l.19,2o.19,2r.19,2u.19,2x.19,30.19,33.19,3r.19,3u.19,3x.19,40.19,4l.19,4o.19,4r.19,4u.19,56.19,59.19,5c.19,5f.19,5u.19,5x.19,60.19,63.19,6c.19,6f.19,6i.19,7c.19,7f.19,7i.19,7u.19,7x.19,80.19,83.19,86.19,89.19,8c.19,8f.19,8i.19,8l.19,8u.19,8x.19,90.19,9f.19,9i.19,9l.19,9o.19,a0.19,a3.19,a6.19,a9.19,ar.19,au.19,ax.19,b0.19,b9.19,bc.19,bf.19,cl.19,co.19,cr.19,x.1c,10.1c,13.1c,16.1c,19.1c,1c.1c,1f.1c,1i.1c,20.1c,23.1c,26.1c,29.1c,2c.1c,2f.1c,2i.1c,2l.1c,2o.1c,2r.1c,2u.1c,2x.1c,30.1c,33.1c,3r.1c,3u.1c,3x.1c,40.1c,4l.1c,4o.1c,4r.1c,4u.1c,59.1c,5c.1c,5f.1c,5i.1c,5u.1c,5x.1c,60.1c,63.1c,6c.1c,6f.1c,6i.1c,7c.1c,7f.1c,7i.1c,7x.1c,80.1c,83.1c,86.1c,89.1c,8c.1c,8f.1c,8i.1c,8l.1c,8u.1c,8x.1c,90.1c,9i.1c,9l.1c,9o.1c,a0.1c,a3.1c,a6.1c,au.1c,ax.1c,b0.1c,b9.1c,bc.1c,bf.1c,cl.1c,co.1c,cr.1c,x.1f,10.1f,13.1f,16.1f,19.1f,1c.1f,1f.1f,1i.1f,20.1f,23.1f,26.1f,29.1f,2c.1f,2f.1f,2i.1f,2l.1f,2o.1f,2r.1f,2u.1f,2x.1f,30.1f,33.1f,3r.1f,3u.1f,3x.1f,40.1f,4l.1f,4o.1f,4r.1f,4u.1f,5c.1f,5f.1f,5i.1f,5u.1f,5x.1f,60.1f,63.1f,6c.1f,6f.1f,6i.1f,7c.1f,7f.1f,7i.1f,83.1f,86.1f,89.1f,8c.1f,8f.1f,8i.1f,8l.1f,8u.1f,8x.1f,90.1f,9i.1f,9l.1f,9o.1f,9r.1f,9x.1f,a0.1f,a3.1f,a6.1f,au.1f,ax.1f,b0.1f,b9.1f,bc.1f,bf.1f,cl.1f,co.1f,cr.1f,10.1i,13.1i,16.1i,19.1i,1c.1i,1f.1i,1i.1i,23.1i,26.1i,29.1i,2c.1i,2f.1i,2i.1i,2l.1i,2o.1i,2r.1i,2u.1i,2x.1i,30.1i,10.1l,13.1l,16.1l,19.1l,1c.1l,1f.1l,1i.1l,26.1l,29.1l,2c.1l,2f.1l,2i.1l,2l.1l,2o.1l,2r.1l,2u.1l,2x.1l,13.1o,16.1o,19.1o,1c.1o,1f.1o,1i.1o,29.1o,2c.1o,2f.1o,2i.1o,2l.1o,2o.1o,2r.1o,2u.1o,19.1r,1c.1r,1f.1r,1i.1r,2f.1r,2i.1r,2l.1r,2o.1r", "s4": "0.0,4.0,8.0,c.0,g.0,k.0,o.0,s.0,w.0,10.0,1g.0,1k.0,1o.0,1s.0,1w.0,20.0,24.0,28.0,0.4,4.4,8.4,c.4,g.4,k.4,o.4,s.4,w.4,10.4,14.4,18.4,1o.4,1s.4,1w.4,20.4,24.4,28.4,2c.4,2g.4,2k.4,4.8,8.8,c.8,g.8,k.8,o.8,s.8,w.8,10.8,14.8,18.8,1c.8,1s.8,1w.8,20.8,24.8,28.8,2c.8,2g.8,2k.8,2o.8,4.c,8.c,c.c,g.c,k.c,o.c,s.c,w.c,10.c,14.c,18.c,1c.c,1g.c,1w.c,20.c,24.c,28.c,2c.c,2g.c,2k.c,2o.c,2s.c,3g.c,3k.c,3o.c,3s.c,3w.c,40.c,44.c,48.c,4c.c,4o.c,4s.c,4w.c,50.c,54.c,58.c,5c.c,5w.c,60.c,6c.c,6g.c,7c.c,7g.c,84.c,88.c,8c.c,8g.c,8k.c,8w.c,90.c,94.c,98.c,9c.c,9g.c,9k.c,ag.c,ak.c,bc.c,bg.c,bk.c,bo.c,bs.c,bw.c,c0.c,c8.c,cc.c,cg.c,ck.c,co.c,cs.c,cw.c,d0.c,d4.c,8.g,c.g,g.g,k.g,o.g,s.g,w.g,10.g,14.g,18.g,1c.g,1g.g,1w.g,20.g,24.g,28.g,2c.g,2g.g,2k.g,2o.g,2s.g,2w.g,3g.g,3k.g,3o.g,3s.g,3w.g,40.g,44.g,48.g,4c.g,4o.g,4s.g,4w.g,50.g,54.g,58.g,5c.g,5g.g,5w.g,60.g,6c.g,6g.g,6k.g,78.g,7c.g,7g.g,7w.g,80.g,84.g,88.g,8c.g,8g.g,8k.g,8w.g,90.g,94.g,98.g,9c.g,9g.g,9k.g,9o.g,ac.g,ag.g,ak.g,ao.g,b8.g,bc.g,bg.g,bk.g,bo.g,bs.g,bw.g,c0.g,c8.g,cc.g,cg.g,ck.g,co.g,cs.g,cw.g,d0.g,d4.g,10.k,14.k,18.k,1c.k,1g.k,1k.k,1w.k,20.k,24.k,28.k,2c.k,3s.k,3w.k,40.k,4o.k,4s.k,58.k,5c.k,5g.k,5k.k,5w.k,60.k,6c.k,6g.k,6k.k,6o.k,78.k,7c.k,7g.k,7s.k,7w.k,80.k,84.k,8w.k,90.k,9g.k,9k.k,9o.k,9s.k,ac.k,ag.k,ak.k,ao.k,b8.k,bc.k,bg.k,ck.k,co.k,cs.k,10.o,14.o,18.o,1c.o,1g.o,1k.o,1w.o,20.o,24.o,28.o,3s.o,3w.o,40.o,4o.o,4s.o,5c.o,5g.o,5k.o,5w.o,60.o,6c.o,6g.o,6k.o,6o.o,74.o,78.o,7c.o,7g.o,7s.o,7w.o,8w.o,90.o,9k.o,9o.o,9s.o,a8.o,ac.o,ag.o,ak.o,ao.o,as.o,b8.o,bc.o,bg.o,ck.o,co.o,cs.o,10.s,14.s,18.s,1c.s,1g.s,1k.s,1w.s,20.s,24.s,3s.s,3w.s,40.s,4o.s,4s.s,5c.s,5g.s,5k.s,5w.s,60.s,6c.s,6g.s,6k.s,6o.s,6s.s,70.s,74.s,78.s,7c.s,7g.s,7o.s,7s.s,7w.s,8w.s,90.s,9k.s,9o.s,9s.s,a8.s,ac.s,ak.s,ao.s,as.s,b8.s,bc.s,bg.s,ck.s,co.s,cs.s,10.w,14.w,18.w,1c.w,1g.w,1k.w,1w.w,20.w,24.w,3s.w,3w.w,40.w,4o.w,4s.w,4w.w,50.w,54.w,58.w,5c.w,5g.w,5w.w,60.w,6c.w,6g.w,6k.w,6o.w,6s.w,6w.w,70.w,74.w,78.w,7c.w,7g.w,7o.w,7s.w,7w.w,8w.w,90.w,94.w,98.w,9c.w,9g.w,9k.w,9o.w,a4.w,a8.w,ac.w,ao.w,as.w,b8.w,bc.w,bg.w,bk.w,bo.w,bs.w,bw.w,ck.w,co.w,cs.w,10.10,14.10,18.10,1c.10,1g.10,1k.10,1w.10,20.10,24.10,28.10,3s.10,3w.10,40.10,4o.10,4s.10,4w.10,50.10,54.10,58.10,5c.10,5w.10,60.10,6c.10,6g.10,6o.10,6s.10,6w.10,70.10,74.10,7c.10,7g.10,7o.10,7s.10,7w.10,8w.10,90.10,94.10,98.10,9c.10,9g.10,9k.10,a4.10,a8.10,ac.10,ao.10,as.10,aw.10,b8.10,bc.10,bg.10,bk.10,bo.10,bs.10,bw.10,ck.10,co.10,cs.10,10.14,14.14,18.14,1c.14,1g.14,1k.14,1w.14,20.14,24.14,28.14,3s.14,3w.14,40.14,4o.14,4s.14,54.14,58.14,5c.14,5w.14,60.14,6c.14,6g.14,6s.14,6w.14,70.14,74.14,7c.14,7g.14,7s.14,7w.14,80.14,8w.14,90.14,9c.14,9g.14,9k.14,a4.14,a8.14,ac.14,ag.14,ak.14,ao.14,as.14,aw.14,b8.14,bc.14,bg.14,ck.14,co.14,cs.14,10.18,14.18,18.18,1c.18,1g.18,1k.18,20.18,24.18,28.18,2c.18,2g.18,3s.18,3w.18,40.18,4o.18,4s.18,58.18,5c.18,5g.18,5w.18,60.18,6c.18,6g.18,7c.18,7g.18,7s.18,7w.18,80.18,84.18,88.18,8c.18,8g.18,8k.18,8w.18,90.18,9g.18,9k.18,9o.18,a0.18,a4.18,a8.18,ac.18,ag.18,ak.18,ao.18,as.18,aw.18,b8.18,bc.18,bg.18,ck.18,co.18,cs.18,10.1c,14.1c,18.1c,1c.1c,1g.1c,1k.1c,20.1c,24.1c,28.1c,2c.1c,2g.1c,2k.1c,2o.1c,2s.1c,2w.1c,30.1c,3s.1c,3w.1c,40.1c,4o.1c,4s.1c,58.1c,5c.1c,5g.1c,5w.1c,60.1c,6c.1c,6g.1c,7c.1c,7g.1c,7w.1c,80.1c,84.1c,88.1c,8c.1c,8g.1c,8k.1c,8w.1c,90.1c,9g.1c,9k.1c,9o.1c,a0.1c,a4.1c,as.1c,aw.1c,b0.1c,b8.1c,bc.1c,bg.1c,ck.1c,co.1c,cs.1c,10.1g,14.1g,18.1g,1c.1g,1g.1g,1k.1g,20.1g,24.1g,28.1g,2c.1g,2g.1g,2k.1g,2o.1g,2s.1g,2w.1g,30.1g,3s.1g,3w.1g,40.1g,4o.1g,4s.1g,5c.1g,5g.1g,5k.1g,5w.1g,60.1g,6c.1g,6g.1g,7c.1g,7g.1g,84.1g,88.1g,8c.1g,8g.1g,8k.1g,8w.1g,90.1g,9k.1g,9o.1g,9s.1g,a0.1g,a4.1g,aw.1g,b0.1g,b8.1g,bc.1g,bg.1g,ck.1g,co.1g,cs.1g,10.1k,14.1k,18.1k,1c.1k,1g.1k,1k.1k,24.1k,28.1k,2c.1k,2g.1k,2k.1k,2o.1k,2s.1k,2w.1k,30.1k,14.1o,18.1o,1c.1o,1g.1o,1k.1o,28.1o,2c.1o,2g.1o,2k.1o,2o.1o,2s.1o,2w.1o"};
  var ctx = null; // taken in start(): the dots are drawn on their own thread where the browser allows it
  var dpr = Math.min(devicePixelRatio || 1, 2);
  var W, H, lw, lh, lx, ly, dots = [];

  var seed = 20261210; // the same pattern on every visit
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function rand(a, b) { return a + rnd() * (b - a); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }

  function setup() {
    // sizes from the boxes boot.js measured before the stage was added (the loader fills the window and the wordmark
    // is min(62vw, 800px) wide, centred); measuring them here made the browser lay out the whole new stage at once
    var vp = window.__tcVP;
    if (vp && vp.w && vp.h) {
      W = vp.w; H = vp.h; lw = Math.min(vp.w * .62, 800); lh = lw * VH / VW; lx = (W - lw) / 2; ly = (H - lh) / 2;
    } else {
      // same sizes from the window (the loader fills it; the wordmark is min(62vw, 800px), centred) without a layout pass
      W = window.innerWidth; H = window.innerHeight; lw = Math.min(W * .62, 800); lh = lw * VH / VW; lx = (W - lw) / 2; ly = (H - lh) / 2;
    }
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);

    // the wordmark's dot grid, sampled once ahead of time (the same 0.32-scale fill, every 3rd or 4th pixel inside the mark)
    var ow = PRE.ow, oh = PRE.oh, targets = [];
    (W < 700 ? PRE.s4 : PRE.s3).split(',').forEach(function (q) {
      var k = q.indexOf('.'), x = parseInt(q.slice(0, k), 36), y = parseInt(q.slice(k + 1), 36);
      targets.push([lx + (x + .5) / ow * lw, ly + (y + .5) / oh * lh]);
    });

    // nest pattern: quarter arcs around a grid of corners, three rings each
    if (!W || !H) return;
    var cell = Math.max(W, H) / (W < 700 ? 3 : 4.2), arcs = [];
    for (var gx = 0; gx <= W / cell + 1; gx++) for (var gy = 0; gy <= H / cell + 1; gy++) {
      var q = (gx + gy) % 4, a0 = q * Math.PI / 2;
      [.35, .5, .65].forEach(function (k) { arcs.push({ cx: gx * cell, cy: gy * cell, r: k * cell, a0: a0, dir: (gx + gy) % 2 ? 1 : -1 }); });
    }
    dots = targets.map(function (t, i) {
      var a = arcs[(rnd() * arcs.length) | 0];
      return {
        tx: t[0], ty: t[1], a: a, off: rand(0, Math.PI / 2), run: rand(.8, 1.5),
        d: (t[0] - lx) / lw * .28 + rand(0, .08), // gather left to right
        o: (i * 2.39996) % 6.2832, b: rnd(), cx: W / 2, cy: H / 2, lw: lw, k: H > W ? .95 : .34,
        r: rand(1.3, 2.4), c: rnd() < .07 ? '#B66A43' : '#FFFFFF'
      };
    });
  }

  var T0 = 0, DUR = quick ? 900 : 2100;
  function frame(now) {
    if (!T0) T0 = now;
    var p = (now - T0) / DUR;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var spread = clamp((p - .78) / .2); // ink spreads into the solid mark
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i], a = d.a;
      var ang = a.a0 + a.dir * (d.off + d.run * Math.min(p, .45) * 3.2);
      var sx = a.cx + Math.cos(ang) * a.r, sy = a.cy + Math.sin(ang) * a.r;
      var g = ease(clamp((p - .3 - d.d) / .42));
      var x = sx + (d.tx - sx) * g, y = sy + (d.ty - sy) * g;
      var rr = d.r * (1 - g) + 1.6 * g + spread * 2.4;
      ctx.globalAlpha = (p < .08 ? p / .08 : 1) * (1 - spread) * (g > 0 ? 1 : .75);
      ctx.fillStyle = g > .9 ? '#FFFFFF' : d.c;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fill();
    }
    solid.style.opacity = spread.toFixed(3);
    if (p < 1) requestAnimationFrame(frame);
    else { ctx.clearRect(0, 0, W, H); done(); }
  }
  /* The same drawing, on its own thread. The page is busiest exactly while the loader plays (the scene's script is
     being read and the scene built), and every long step froze the dots. A worker keeps drawing through that. It also
     draws the solid wordmark itself, so the hand-over from dots to mark never waits for the page either. */
  function work() {
    var S = self, cvs = null, ctx = null, go = false;
    var raf = S.requestAnimationFrame ? function (f) { return S.requestAnimationFrame(f); } : function (f) { return setTimeout(function () { f(performance.now()); }, 16); };
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
    S.onmessage = function (e) {
      var m = e.data || {};
      if (m.clear) { if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cvs.width, cvs.height); } return; }
      if (m.go) { go = true; return; }
      cvs = m.cv; ctx = cvs && cvs.getContext('2d');
      if (!ctx) { S.postMessage({ fail: 1 }); return; }
      var W = m.W, H = m.H, dpr = m.dpr, dots = m.dots, A = m.A, G = m.G, path = null, T0 = 0, n = 0, last = 0, mx = 0, gS = 0;
      try { path = new Path2D(m.d); } catch (x) {}
      if (!path) S.postMessage({ nopath: 1 });
      function mark(a) {
        if (!path || a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF'; ctx.translate(m.lx, m.ly); ctx.scale(m.lw / m.VW, m.lh / m.VH); ctx.fill(path, 'evenodd'); ctx.restore();
      }
      /* One choreography, the same on every visit: the wordmark breaks into its ink dots, which drift out onto the
         nest arcs and keep circling at one steady pace while the scene is prepared; once it is ready they gather back,
         left to right, into the solid wordmark. Only the circling part grows or shrinks with the loading time. */
      function frame(now) {
        if (!T0) T0 = now;
        var dtm = last ? now - last : 0;
        if (last) mx = Math.max(mx, dtm); last = now; n++;
        var t = now - T0, u = clamp(t / A);
        if (!gS && go && t >= A) gS = now;
        var v = gS ? clamp((now - gS) / G) : 0;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        if (v >= 1) { mark(1); S.postMessage({ done: 1, n: n, mx: Math.round(mx) }); return; }
        var spread = clamp((v - .8) / .2), turn = t / 1000 * .55;
        mark(Math.max(1 - ease(clamp(u / .4)), spread));
        for (var i = 0; i < dots.length; i++) {
          var d = dots[i], a = d.a;
          // a slow halo around the wordmark: outer bands turn slower, the far side of the ring is dimmer and smaller
          var rx = d.lw * (.5 + .24 * d.b), ang = d.o + turn * (1.15 - .55 * d.b), dep = Math.sin(ang);
          var sx = d.cx + Math.cos(ang) * rx, sy = d.cy + dep * rx * d.k;
          var k = ease(clamp((u - d.d * .8) / .7)) * (1 - ease(clamp((v - d.d) / .64)));
          var x = d.tx + (sx - d.tx) * k, y = d.ty + (sy - d.ty) * k;
          var z = 1 + .28 * dep * k, rr = (1.6 + (d.r - 1.6) * k) * z + spread * 2.4;
          ctx.globalAlpha = Math.min(1, u * 5) * (1 - spread) * (1 - k * (.32 - .3 * dep));
          ctx.fillStyle = k > .1 ? d.c : '#FFFFFF';
          ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fill();
        }
        ctx.globalAlpha = 1;
        raf(frame);
      }
      raf(frame);
    };
  }
  function offMain() {
    var wk = null, url = '';
    try {
      if (!cv.transferControlToOffscreen || !window.Worker || !window.OffscreenCanvas || !window.Blob || !window.URL || !URL.createObjectURL) return false;
      url = URL.createObjectURL(new Blob(['(' + work.toString() + ')()'], { type: 'text/javascript' }));
      wk = new Worker(url);
    } catch (e) { return false; }
    function end() { solid.style.opacity = 1; done(); }
    try {
      var off = cv.transferControlToOffscreen();
      clearTimeout(capT); capT = setTimeout(end, 15000); // the worker ends the loader itself
      wk.onerror = end;
      wk.onmessage = function (e) {
        var m = e.data || {};
        if (m.fail) return end();
        if (m.spread) { solid.style.transition = 'opacity ' + Math.round(m.ms) + 'ms linear'; solid.style.opacity = 1; return; }
        if (m.done) {
          window.__tcInkStat = [m.n, m.mx];
          end();
          // the page's own wordmark is showing now: the drawn one goes, two frames later
          requestAnimationFrame(function () { requestAnimationFrame(function () {
            try { wk.postMessage({ clear: 1 }); } catch (x) {}
            setTimeout(function () { try { wk.terminate(); URL.revokeObjectURL(url); } catch (x) {} }, 600);
          }); });
        }
      };
      // tell the drawing thread when the scene is ready (or the loader has been released some other way)
      /* tell the drawing thread to gather once the scene is ready AND has settled: its first frames behind the loader
         upload pictures and build shaders, so the wordmark waits for a run of steady frames (phones wait a little longer) */
      var mob = window.TC_MOBILE || (window.innerWidth || 1200) < 768, MIN = mob ? 900 : 350, MAX = mob ? 3500 : 2500, NEED = mob ? 20 : 12, OK = mob ? 40 : 30;
      var iv = setInterval(function () {
        if (!window.__tcReadyAt && !finished) return;
        clearInterval(iv);
        /* pre-roll: behind the loader the scene is drawn once at every chapter of the story, so the graphics chip has
           built and uploaded what each part needs before the visitor scrolls there (otherwise the first pass through
           a chapter stutters while it does that work). Then it goes back to where the page is. */
        var P = [.09, .16, .24, .33, .4, .47, .55, .63, .7, .76, .82, .88, .94, .99], pi = 0, back = null, fr = 0, sk = null;
        // the scene is normally left undrawn while the loader lifts; it is drawn for the pre-roll and then left as it was
        function done2() { if (back !== null && window.__tcSetP) window.__tcSetP(back); if (sk !== null) window.__tcSkip = false; /* keep drawing: putting the pause back could outlast its own timer */ settle(); }
        (function roll() {
          if (finished || !window.__tcSetP) return done2();
          if (window.__tcHold) return requestAnimationFrame(roll);
          if (sk === null) { sk = !!window.__tcSkip; window.__tcSkip = false; }
          if (fr++ % 2 === 0) { var o = window.__tcSetP(pi < P.length ? P[pi] : back); if (back === null) back = o; if (pi++ >= P.length) return requestAnimationFrame(function () { requestAnimationFrame(done2); }); }
          requestAnimationFrame(roll);
        })();
      }, 40);
      function settle() {
        var t0 = performance.now(), lastF = 0, run = 0;
        (function watch(now) {
          if (lastF) run = (now - lastF) < OK ? run + 1 : 0;
          lastF = now;
          var el = now - t0;
          if (finished || el >= MAX || (el >= MIN && run >= NEED)) { try { wk.postMessage({ go: 1 }); } catch (x) {} return; }
          requestAnimationFrame(watch);
        })(t0);
      }
      wk.postMessage({ cv: off, W: W, H: H, dpr: dpr, dots: dots, A: 650, G: 950, d: pathEl.getAttribute('d'), lx: lx, ly: ly, lw: lw, lh: lh, VW: VW, VH: VH }, [off]);
      return true;
    } catch (e) { end(); return true; } // the canvas may already be handed over: show the wordmark and go on
  }
  function start() {
    try { setup(); } catch (e) { dots = []; }
    if (!dots.length || !W) { solid.style.opacity = 1; done(); return; }
    if (offMain()) return;
    ctx = cv.getContext('2d');
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
