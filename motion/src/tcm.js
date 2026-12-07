/* Trimcraft phone layout 1.2.0
   Acts only on screens 767px wide and below, never on the home page.
   To switch it off: remove the site script "tcmobile" in Webflow and publish. */
(function(){
var D=document,W=window,H=D.documentElement,L=W.location,P=L.pathname.replace(/\/+$/,'')||'/';
if(P==='/'||P==='/about-phone-preview'||H.classList.contains('tcm'))return;
if(!W.matchMedia||!W.matchMedia('(max-width:767px)').matches)return;
/* preview gate: when true the layout only shows with ?m=2 in the address (off since go-live) */
var GATE=__GATE__;
if(GATE&&!/[?&]m=2(?:&|$)/.test(L.search))return;
var seg=(P.split('/')[1]||'').replace(/[^a-z0-9-]/gi,'');
H.classList.add('tcm');if(seg)H.classList.add('tcm-'+seg);H.setAttribute('data-tcm','1.2.0');
var css=D.createElement('style');css.id='tcm-css';css.textContent=__CSS__;(D.head||H).appendChild(css);

function ready(f){if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',f);else f()}
function q(s,r){return (r||D).querySelector(s)}
function qa(s,r){return [].slice.call((r||D).querySelectorAll(s))}
function el(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e}
function pad(n){return ('0'+n).slice(-2)}
var AR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
var WA='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2Zm5.8 14.13c-.24.68-1.42 1.31-1.96 1.36-.5.05-.97.23-3.26-.68-2.76-1.09-4.5-3.91-4.64-4.09-.13-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.99.95-2.26.24-.27.53-.34.71-.34l.51.01c.16.01.38-.06.6.46.24.55.8 1.89.87 2.03.07.14.11.3.02.48-.09.18-.14.3-.27.46l-.41.48c-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.89 1.04.93 1.92 1.22 2.19 1.35.27.14.43.11.59-.07.16-.18.68-.8.86-1.07.18-.27.36-.23.61-.14.25.09 1.58.75 1.85.88.27.14.45.2.52.32.07.11.07.66-.17 1.33Z"/></svg>';

ready(function(){
var RM=W.matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in W;
/* keep these rules after the site's own styles */
(D.head||H).appendChild(css);

/* preview only: carry ?m=2 across internal links */
if(GATE)qa('a[href^="/"]').forEach(function(a){var h=a.getAttribute('href');if(h.charAt(1)==='/'||/[?&]m=2/.test(h))return;var i=h.indexOf('#'),b=i<0?h:h.slice(0,i);a.setAttribute('href',b+(b.indexOf('?')<0?'?':'&')+'m=2'+(i<0?'':h.slice(i)))});

/* swipe cards: counter, progress line, hint */
function rail(tr,sel){var cs=qa(sel,tr),n=cs.length;if(n<2)return;
var r=el('div','tcm-rail','<span class="tcm-rail-n"><b>01</b> / '+pad(n)+'</span><span class="tcm-rail-t"><i class="tcm-rail-f"></i></span><span class="tcm-rail-h">Swipe'+AR+'</span>');
if(tr.matches('.t-wrap-grid-g3'))r.className+=' tcm-rail-w';tr.parentNode.insertBefore(r,tr.nextSibling);var nb=q('b',r),f=q('.tcm-rail-f',r),hint=q('.tcm-rail-h',r),t=0;
function upd(){t=0;var m=tr.scrollWidth-tr.clientWidth,p=m>0?tr.scrollLeft/m:0,i=Math.round(p*(n-1));nb.textContent=pad(i+1);f.style.transform='scaleX('+((i+1)/n)+')';if(p>.02)hint.style.opacity=0}
tr.addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(upd)},{passive:true});upd();
cs.forEach(function(c){c.removeAttribute('aria-hidden')})}

/* a figure counts up once and always ends on the text that was on the page */
function count(list){if(!list.length||RM||!IO)return;var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);var n=x.target,s=n.textContent,m=s.trim().match(/^(\d[\d,]*)(.*)$/);if(!m||n.children.length)return;var to=parseInt(m[1].replace(/,/g,''),10),suf=m[2],t0=0,d=1100+Math.min(600,to*4);
function fr(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/d),e=1-Math.pow(1-k,4);n.textContent=Math.round(to*e).toLocaleString('en-US')+suf;if(k<1)requestAnimationFrame(fr);else n.textContent=s}requestAnimationFrame(fr)})},{threshold:.6});list.forEach(function(x){io.observe(x)})}

/* section menu: bring the current page's chip into view */
qa('.t-chips,.t-sec-tight .t-wrap-div-2').forEach(function(ch){var cur=q('.w--current,[aria-current],.t-chip-4',ch);
if(cur)ch.scrollLeft=Math.max(0,cur.getBoundingClientRect().left-ch.getBoundingClientRect().left-22)});

/* About */
var story=q('.t-seq-text');if(story)rail(story,'.t-seq-t');
var p1=q('.ab-sec .ab-p');
if(p1&&qa('.ab-p',p1.parentNode).length>1){var box=p1.parentNode,ps=qa('.ab-p',box),b=el('button','tcm-more','<span>Read more</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>');b.type='button';b.setAttribute('aria-expanded','false');
ps[ps.length-1].parentNode.insertBefore(b,ps[ps.length-1].nextSibling);
b.addEventListener('click',function(){var o=box.classList.toggle('tcm-open');b.setAttribute('aria-expanded',o?'true':'false');b.firstChild.textContent=o?'Read less':'Read more'})}
count(qa('.t-stats-b'));

/* Product pages */
if(seg==='products'){var steps=q('.t-steps');if(steps)rail(steps,'.t-steps-li');count(qa('.t-spec-tr:nth-child(2) .t-spec-td-2'))}

/* Process, Leadership, Sustainability */
if(seg==='process')qa('.wk-steps').forEach(function(s){rail(s,'.wk-t')});
if(seg==='leadership'||seg==='sustainability')qa('.t-wrap-grid-g3').forEach(function(s){rail(s,':scope>*')});

/* action bar and reading line */
var rd=el('i','tcm-read');D.body.appendChild(rd);
var bar=null,st={cta:0,end:0,kb:0,go:0};
if(P!=='/thank-you'){
var form=q('main form')||q('form'),heroCta=q('[data-v~="hero"] [data-v~="acts"]'),heroQ=q('[data-v~="hero"] a[href*="get-a-quote"]');
var first=form?'<a class="tcm-q tcm-dn" href="#">Go to the form'+AR+'</a>':'<a class="tcm-q" href="/get-a-quote'+(GATE?'?m=2':'')+'">Get a quote'+AR+'</a>';
bar=el('div','tcm-bar',first+'<a class="tcm-w" target="_blank" rel="noopener" href="https://wa.me/923228690704?text='+encodeURIComponent('Hello Trimcraft, I would like a quote.')+'">'+WA+'WhatsApp</a>');
bar.setAttribute('role','region');bar.setAttribute('aria-label','Quick actions');D.body.appendChild(bar);
var qb=q('.tcm-q',bar);
if(form)qb.addEventListener('click',function(e){e.preventDefault();form.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})});
else if(heroQ)qb.addEventListener('pointerdown',function(){qb.setAttribute('href',heroQ.getAttribute('href'))});
D.addEventListener('focusin',function(e){if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){st.kb=1;show()}});
D.addEventListener('focusout',function(){st.kb=0;show()});
if(IO){
/* never two quote buttons on screen: the bar steps aside for the page's own */
if(heroCta){st.cta=1;new IntersectionObserver(function(es){st.cta=es[0].isIntersecting?1:0;show()}).observe(heroCta)}
var ends=qa('.t-close,.t-ft').concat(form?[form]:[]),seen=[];
var eo=new IntersectionObserver(function(es){es.forEach(function(x){var i=seen.indexOf(x.target);if(x.isIntersecting&&i<0)seen.push(x.target);if(!x.isIntersecting&&i>=0)seen.splice(i,1)});st.end=seen.length?1:0;show()},{rootMargin:'0px 0px -40px 0px'});
ends.forEach(function(x){eo.observe(x)})}
setTimeout(function(){st.go=1;show()},RM?0:700)}
function show(){if(bar)bar.classList.toggle('on',!!st.go&&!st.cta&&!st.end&&!st.kb&&(!!heroCta||W.scrollY>W.innerHeight*.5))}
var tk=0;function sc(){tk=0;var max=H.scrollHeight-W.innerHeight;rd.style.transform='scaleX('+(max>0?Math.min(1,W.scrollY/max):0)+')';if(bar&&!heroCta)show()}
W.addEventListener('scroll',function(){if(!tk)tk=requestAnimationFrame(sc)},{passive:true});W.addEventListener('resize',sc);sc();
});
})();
