import re,json,sys,hashlib,base64
css=open('motion/src/tcm.css').read()
css=re.sub(r'/\*.*?\*/','',css,flags=re.S); css=re.sub(r'\s*\n\s*','',css); css=re.sub(r'\s*([{};])\s*',r'\1',css)
js=open('motion/src/tcm.js').read().replace('__CSS__',json.dumps(css)).replace('__GATE__',sys.argv[1] if len(sys.argv)>1 else 'true')
out=sys.argv[2] if len(sys.argv)>2 else 'motion/tc-mobile.js'
open(out,'w').write(js)
print(out,len(js),'sha384-'+base64.b64encode(hashlib.sha384(js.encode()).digest()).decode())
