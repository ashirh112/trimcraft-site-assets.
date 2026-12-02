"""Round 66 patch for home3d/app.js: finer start-up slices (owner items 1-4, 6). Run once on the r65 app.js."""
import re, sys
P = sys.argv[1]
s = open(P, encoding='utf-8').read()
Y = 'if(__yc())await __yy();'

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:120])
    s = s.replace(old, new)

def block_end(src, i):
    """index of the } that closes the { at/after i (skips strings and templates)"""
    j = src.index('{', i); d = 0; k = j
    while True:
        c = src[k]
        if c in '"\'':
            k = skip_str(src, k); continue
        if c == '`':
            k = skip_tpl(src, k); continue
        if c == '{': d += 1
        elif c == '}':
            d -= 1
            if d == 0: return k
        k += 1

def skip_str(src, k):
    q = src[k]; k += 1
    while src[k] != q:
        k += 2 if src[k] == '\\' else 1
    return k + 1

def skip_tpl(src, k):
    k += 1
    while src[k] != '`':
        if src[k] == '\\': k += 2; continue
        if src.startswith('${', k):
            k = block_end(src, k + 1) + 1; continue
        k += 1
    return k + 1

def top_semis(body):
    """positions of ; at nesting depth 0 inside a function body string"""
    out = []; d = 0; k = 0
    while k < len(body):
        c = body[k]
        if c in '"\'': k = skip_str(body, k); continue
        if c == '`': k = skip_tpl(body, k); continue
        if c in '([{': d += 1
        elif c in ')]}': d -= 1
        elif c == ';' and d == 0: out.append(k)
        k += 1
    return out

def asyncify(name):
    """make function NAME async and let it pause between its top-level statements; awaited at every call site"""
    global s
    head = 'function %s(' % name
    i = s.index(head)
    b0 = s.index('{', i); b1 = block_end(s, i)
    body = s[b0 + 1:b1]
    ins = []
    for p in top_semis(body):
        nxt = body[p + 1:p + 12].lstrip()
        if re.match(r'(else|catch|finally|while)\b', nxt) or p == len(body) - 1: continue
        ins.append(p + 1)
    for p in reversed(ins): body = body[:p] + Y + body[p:]
    s = s[:i] + 'async ' + s[i:b0 + 1] + body + s[b1:]
    # call sites: NAME(args) -> (await NAME(args))
    pat = re.compile(r'(?<![\w.$])' + re.escape(name) + r'\(')
    out = []; last = 0
    for m in pat.finditer(s):
        if s[m.start() - 9:m.start()] == 'function ': continue
        # find closing paren
        d = 0; k = m.end() - 1
        while True:
            c = s[k]
            if c in '"\'': k = skip_str(s, k); continue
            if c == '`': k = skip_tpl(s, k); continue
            if c == '(': d += 1
            elif c == ')':
                d -= 1
                if d == 0: break
            k += 1
        out.append((m.start(), k + 1))
    for a, b in reversed(out): s = s[:a] + '(await ' + s[a:b] + ')' + s[b:]
    return len(ins), len(out)

# 1. slices of at most ~5 ms (was 9)
rep('const __yc=()=>performance.now()-__yt>9,', 'const __yc=()=>performance.now()-__yt>(window.__tcSlice||5),')

# 2. environment light (PMREM) made in slices, its shaders linked in parallel first
old = 'an.environment=tx.fromScene('
i = s.index(old); j = s.index(').texture;', i)
envfn = s[i + len(old):j]            # "(()=>{...})(),.04"
s = s[:i] + 'an.environment=(await __pmA(tx,' + envfn + ')).texture;' + s[j + len(').texture;'):]
PM = ('async function __pmA(g,t,e){let R=g._renderer;w0=R.getRenderTarget(),S0=R.getActiveCubeFace(),b0=R.getActiveMipmapLevel(),'
      'T0=R.xr.enabled,R.xr.enabled=!1,g._setSize(256);let s=g._allocateTargets();s.depthBuffer=!0;'
      'try{let c=new gn(90,1,.1,100),q=new Bt(g._lodPlanes[0],g._blurMaterial);R.setRenderTarget(s);let p=[R.compileAsync(t,c),R.compileAsync(q,E0)];'
      'R.setRenderTarget(w0,S0,b0);await Promise.race([Promise.all(p),new Promise(r=>setTimeout(r,1500))])}catch(x){}'
      'await __yy();g._sceneToCubeUV(t,.1,100,s);await __yy();e>0&&g._blur(s,0,0,e);await __yy();'
      'let n=R.autoClear,i=g._lodPlanes.length;for(let k=1;k<i;k++){R.autoClear=!1;let o=Math.sqrt(g._sigmas[k]*g._sigmas[k]-g._sigmas[k-1]*g._sigmas[k-1]),'
      'a=Kf[(i-k-1)%Kf.length];g._blur(s,k-1,k,o,a);R.autoClear=n;' + Y + '}g._cleanup(s);return s}')
rep('var s6="169";', PM + 'var s6="169";')

# 3. the big builders pause between their statements
print('c4', asyncify('c4'))
print('f4', asyncify('f4'))
# the two light tubes of the grid: one per slice
rep('GH.add(new Bt(new Ea(GHc,480,.02,10,!0),GHm),new Bt(new Ea(GHc,480,.12,12,!0),GHw));',
    'var GHa=new Bt(new Ea(GHc,480,.02,10,!0),GHm);' + Y + 'var GHb=new Bt(new Ea(GHc,480,.12,12,!0),GHw);' + Y + 'GH.add(GHa,GHb);')
# the floor glow canvas: painted in slices (same strokes, same order)
a = s.index(',GGt=gCv(x=>{'); b = s.index('}),GBm=new Wn(', a)
paint = s[a + len(',GGt=gCv(x=>{'):b]
paint2 = paint.replace('if(s<.02)continue;', 'if(s<.02)continue;').replace('x.fillRect(px-1.5*k,py-1.5*k,3*k,3*k)}', 'x.fillRect(px-1.5*k,py-1.5*k,3*k,3*k);' + Y + '}', 1)
paint2 = paint2.replace('x.arc(cx,cy,GR*k,r1,r2),x.stroke()}', 'x.arc(cx,cy,GR*k,r1,r2),x.stroke();' + Y + '}', 1)
assert paint2.count(Y) == 2
s = s[:a] + ';' + Y + 'var GGt=await (async f=>{let N=Math.min(2048,window.__tcTexMax||2048),c=document.createElement("canvas");c.width=c.height=N;let x=c.getContext("2d");N<2048&&x.setTransform(N/2048,0,0,N/2048,0,0);await f(x);let t=new nr(c);t.colorSpace="srgb";t.anisotropy=8;return t})(async x=>{' + paint2 + '});' + Y + 'var GBm=new Wn(' + s[b + len('}),GBm=new Wn('):]

# 4. canvas size and drawing-buffer: set once (the canvas may already have its final size from the loader)
rep('J=e.width,U=e.height,Y=1,', 'J=e.__tcL?e.__tcL[0]:e.width,U=e.__tcL?e.__tcL[1]:e.height,Y=1,')
rep('J=b,U=H,e.width=Math.floor(b*Y),e.height=Math.floor(H*Y),', 'J=b,U=H,e.width!==Math.floor(b*Y)&&(e.width=Math.floor(b*Y)),e.height!==Math.floor(H*Y)&&(e.height=Math.floor(H*Y)),')

# 5. shadow-map internals reachable, so their shaders can be linked before the opening
rep('let g=new Bt(L,f),p=this;this.enabled=!1,', 'let g=new Bt(L,f),p=this;this.__tc={depth:a,dist:l,v:f,h:u,quad:g};this.enabled=!1,')
# soft-shadow samples decided once, before the first shadow (was changed later on small phones, which re-linked them)
rep('Pe.shadow.blurSamples=24;', 'Pe.shadow.blurSamples=window.TC_LOWDEV?4:24;')

# 6. card pictures: painted once, when their drawings are ready, one picture per slice; never uploaded blank
rep('return a({}),Promise.all(n.map(l=>Xv[l]())).then(l=>{let c={};n.forEach((h,d)=>c[h]=l[d]),a(c),window.__tcUp&&__tcUp(o)}),o}',
    'if(!n.length)return a({}),o;o.version=0;return Promise.all(n.map(l=>Xv[l]())).then(l=>{let c={};n.forEach((h,d)=>c[h]=l[d]);(window.__tcPaint||(f=>f()))(()=>{a(c),window.__tcUp&&__tcUp(o)})}),o}')

# 7. final shader pass: object by object in slices (and both sides of see-through two-sided parts)
rep('pr.compileAsync(an,Bi).then(go,go)', '(window.__tcCompileA?__tcCompileA(pr,an,Bi,go):pr.compileAsync(an,Bi).then(go,go))')

# 8. one layout refresh for the scroll story, once fonts are in and the opening is over, in idle time, only if the page height changed
rep('window.__tcRevealAt=Math.round(performance.now());',
    'window.__tcRevealAt=Math.round(performance.now());try{let h0=document.documentElement.scrollHeight;Promise.all([document.fonts?document.fonts.ready:0,new Promise(r=>setTimeout(r,2600))]).then(()=>(window.requestIdleCallback||setTimeout)(()=>{document.documentElement.scrollHeight!==h0&&jt.refresh()},{timeout:4000}))}catch(e){}')
open(P, 'w', encoding='utf-8').write(s)
print('ok', len(s))
