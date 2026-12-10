/* Home: the certificate names become a row of the certificates themselves. Each card shows the certificate,
   lifts on hover, and opens the full certificate on click or tap (close with x, a click or Esc). */
(function () {
  var B = 'https://cdn.prod.website-files.com/6ac4e5131e823fd88cc21de8/', D = document;
  var M = [
    [/ISO/, '6b0eeb3874e489b6be6c4065_trimcraft-certificate-iso-9001', '6b0eeb3874e489b6be6c4050_trimcraft-certificate-iso-9001-card', 'Quality management'],
    [/OEKO/, '6b0eeb382f9d8a202fd0a04b_trimcraft-certificate-oeko-tex', '6b0eeb387fbe01312a6a071e_trimcraft-certificate-oeko-tex-card', 'Tested for harmful substances'],
    [/FSC/, '6b0eeb3674e489b6be6c3e7c_trimcraft-certificate-fsc', '6b0eeb36524519d46e774c3a_trimcraft-certificate-fsc-card', 'Responsibly sourced board'],
    [/GRS/, '6b0eeb366968c3077bddd000_trimcraft-certificate-grs', '6b0eeb140973328d587ea907_trimcraft-certificate-grs-card', 'Recycled content, verified'],
    [/FEM/, '6b0eeb37524519d46e774cc7_trimcraft-certificate-higg-fem', '6b0eeb377fbe01312a6a068a_trimcraft-certificate-higg-fem-card', 'Facility environmental module'],
    [/FSLM/, '6b0eeb3774e489b6be6c4031_trimcraft-certificate-higg-fslm', '6b0eeb37524519d46e774cd5_trimcraft-certificate-higg-fslm-card', 'Facility social and labour module']
  ];
  var E = 'cubic-bezier(.16,1,.3,1)';
  var CSS = [
    '.cert-chips-slot .cert-list{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:18px!important;margin-top:8px}',
    '.cert-chips-slot .cert-list>.w-dyn-item{min-width:0;display:flex}.cert-chips-slot .cert-list>.w-dyn-item>a{flex:1}',
    '.cert-chips-slot a.cert-chip.tcc{display:flex!important;flex-direction:column;align-items:stretch;gap:10px;height:auto!important;width:100%;padding:10px 10px 14px!important;',
    'background:#fff!important;border:1px solid rgba(23,43,70,.1)!important;border-radius:6px 18px 6px 6px!important;color:#172B46!important;text-align:left;white-space:normal!important;',
    'box-shadow:0 14px 30px -22px rgba(14,28,48,.5);cursor:zoom-in;transition:transform .45s ' + E + ',box-shadow .45s ' + E + '}',
    '.cert-chips-slot a.cert-chip.tcc .tcc-im{display:block;aspect-ratio:1000/1414;overflow:hidden;border-radius:3px;background:#f3f0e9}',
    '.cert-chips-slot a.cert-chip.tcc .tcc-im img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .6s ' + E + '}',
    '.cert-chips-slot a.cert-chip.tcc>div:not(.tcc-im){font:700 13px/1.25 Manrope,system-ui,sans-serif;letter-spacing:-.005em}',
    '.cert-chips-slot a.cert-chip.tcc small{display:block;margin-top:-6px;font:500 11.5px/1.3 Manrope,system-ui,sans-serif;color:#444D57}',
    '@media (hover:hover) and (pointer:fine){.cert-chips-slot a.cert-chip.tcc:hover{transform:translate3d(0,-6px,0);box-shadow:0 26px 44px -24px rgba(14,28,48,.55)}',
    '.cert-chips-slot a.cert-chip.tcc:hover .tcc-im img{transform:scale(1.04)}}',
    '@media (max-width:991px){.cert-chips-slot .cert-list{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '@media (max-width:767px){.cert-chips-slot .cert-list{display:flex!important;flex-wrap:nowrap!important;gap:12px!important;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 20px;',
    'margin:8px -20px 0;padding:4px 20px 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    '.cert-chips-slot .cert-list::-webkit-scrollbar{display:none}',
    '.cert-chips-slot .cert-list>.w-dyn-item{flex:0 0 42%;scroll-snap-align:start}}',
    '.tcc-lb{position:fixed;inset:0;z-index:9991;display:grid;place-items:center;background:rgba(14,28,48,.88);opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s;cursor:zoom-out}',
    '.tcc-lb.on{opacity:1;visibility:visible;transition:opacity .3s}',
    '.tcc-lb img{display:block;width:auto;height:auto;max-width:92vw;max-height:88vh;background:#fff;border-radius:6px;box-shadow:0 30px 80px -30px #000;transform:scale(.96);transition:transform .45s ' + E + '}',
    '.tcc-lb.on img{transform:none}',
    '.tcc-lb b{position:absolute;top:18px;right:22px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#172B46;font:400 26px/1 Manrope,sans-serif;cursor:pointer}'
  ].join('');

  function go() {
    var cs = D.querySelectorAll('.cert-chip');
    if (!cs.length) return;
    var st = D.createElement('style'); st.textContent = CSS; D.head.appendChild(st);
    var lb = D.createElement('div'); lb.className = 'tcc-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<img alt=""><b aria-label="Close" role="button">×</b>'; D.body.appendChild(lb);
    function L(k) { var l = window.__tcLenis; if (l && l[k]) l[k](); }
    function close() { if (!lb.classList.contains('on')) return; lb.classList.remove('on'); L('start'); }
    lb.onclick = close;
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    [].forEach.call(cs, function (c) {
      var t = c.textContent.trim(), m = null;
      M.forEach(function (x) { if (!m && x[0].test(t)) m = x; });
      if (!m) return;
      var full = B + m[1] + '.webp';
      c.classList.add('tcc');
      c.setAttribute('aria-label', 'View the ' + t + ' certificate');
      var box = D.createElement('div'); box.className = 'tcc-im';
      var im = D.createElement('img'); im.src = B + m[2] + '.webp'; im.alt = t + ' certificate'; im.loading = 'lazy'; im.decoding = 'async';
      box.appendChild(im); c.insertBefore(box, c.firstChild);
      var s = D.createElement('small'); s.textContent = m[3]; c.appendChild(s);
      c.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var i = lb.firstChild; i.src = full; i.alt = t + ' certificate';
        lb.classList.add('on'); L('stop');
      }, true);
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();
})();
