"""Round 66: let the start of app.js (the three.js, GSAP and Lenis definitions) pause between its top-level statements too."""
import re, sys
P = sys.argv[1]
s = open(P, encoding='utf-8').read()
Y = 'if(__yc())await __yy();'
start = s.index('var s6="169";')          # first library statement (after the helpers)
first = s.index(Y, start)                  # first existing pause after it
assert first > start
seg = s[start:first]
REGPREV = set('(,=:[!&|?{};+-*%<>~^')
out = []; d = 0; k = 0; n = len(seg); last_sig = ';'
def skip_str(t, k):
    q = t[k]; k += 1
    while t[k] != q: k += 2 if t[k] == '\\' else 1
    return k + 1
def skip_tpl(t, k):
    k += 1
    while t[k] != '`':
        if t[k] == '\\': k += 2; continue
        if t.startswith('${', k):
            dd = 0; j = k + 1
            while True:
                c = t[j]
                if c in '"\'': j = skip_str(t, j); continue
                if c == '`': j = skip_tpl(t, j); continue
                if c == '{': dd += 1
                elif c == '}':
                    dd -= 1
                    if dd == 0: break
                j += 1
            k = j + 1; continue
        k += 1
    return k + 1
def skip_re(t, k):
    k += 1; cls = False
    while True:
        c = t[k]
        if c == '\\': k += 2; continue
        if c == '[': cls = True
        elif c == ']': cls = False
        elif c == '/' and not cls: break
        elif c == '\n': raise ValueError('regex newline at %d' % k)
        k += 1
    k += 1
    while k < len(t) and t[k].isalpha(): k += 1
    return k
word_before = re.compile(r'(return|typeof|case|do|else|in|of|new|delete|void|throw|instanceof|yield|await)$')
while k < n:
    c = seg[k]
    if c in '"\'':
        k = skip_str(seg, k); last_sig = 'a'; continue
    if c == '`':
        k = skip_tpl(seg, k); last_sig = 'a'; continue
    if c == '/' and seg[k+1:k+2] not in ('/', '*'):
        prev = seg[:k].rstrip()
        if last_sig in REGPREV or word_before.search(prev[-12:]):
            k = skip_re(seg, k); last_sig = 'a'; continue
    if c == '/' and seg[k+1:k+2] == '*':
        k = seg.index('*/', k) + 2; continue
    if c in '([{': d += 1
    elif c in ')]}': d -= 1
    elif c == ';' and d == 0: out.append(k + 1)
    if not c.isspace(): last_sig = c if not (c.isalnum() or c in '_$') else 'a'
    k += 1
assert d == 0, d
# only break where the next statement is a plain declaration (var/let/const/class/function) or an expression start
ins = [p for p in out if re.match(r'(var |let |const |class |function |[A-Za-z_$][\w$]*[.=(])', seg[p:p+12]) and not re.match(r'(else|catch|finally|while)\b', seg[p:p+8])]
for p in reversed(ins): seg = seg[:p] + Y + seg[p:]
s = s[:start] + seg + s[first:]
open(P, 'w', encoding='utf-8').write(s)
print('library pauses:', len(ins), 'of', len(out))
