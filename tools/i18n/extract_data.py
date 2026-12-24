#!/usr/bin/env python3
"""data.js の 画面に出る 日本語を、種類ごとに 取り出す。-> /home/claude/w/data_todo.json
使い方: python3 extract_data.py [種類] で その種類の 未訳だけ 並べて 出す。"""
import io,json,os,re,subprocess,sys
d=os.path.dirname(os.path.abspath(__file__)); root=os.path.join(d,'..','..')
js=r'''const fs=require('fs'),vm=require('vm');const ctx={window:{},console};vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.argv[3],'utf8'),ctx);const D=ctx.window.NEWS_DATA;const O={};
const S=x=>typeof x==="string"&&/[\u3040-\u30ff\u3400-\u9fff]/.test(x)?x.replace(/\*\*/g,"").trim():null;
const put=(k,v)=>{ const s=S(v); if(s){ (O[k]=O[k]||[]).push(s); } };
(D.three||[]).forEach(t=>{ ["label","title","text","easy","point"].forEach(k=>put("three",t[k])); if(t.ck){ put("three",t.ck.q); (t.ck.o||[]).forEach(o=>put("three",o)); put("three",t.ck.e); } });
(D.top10||[]).forEach(t=>{ ["title","s","text","easy","point"].forEach(k=>put("top10",t[k])); if(t.ck){ put("top10",t.ck.q); (t.ck.o||[]).forEach(o=>put("top10",o)); put("top10",t.ck.e); } });
(D.quiz||[]).forEach(q=>{ put("quiz",q.q); (q.o||[]).forEach(o=>put("quiz",o)); put("quiz",q.e); });
["weather","number"].forEach(k=>{ const v=D[k]; if(Array.isArray(v)) v.forEach(x=>{ if(typeof x==="string") put(k,x); else if(x&&typeof x==="object") Object.values(x).forEach(y=>put(k,y)); }); else if(v&&typeof v==="object") Object.values(v).forEach(y=>{ if(Array.isArray(y)) y.forEach(z=>put(k,z)); else put(k,y); }); });
(D.glossary||[]).forEach(g=>{ put("gloss",g[0]); put("gloss",g[2]); put("gloss",g[3]); });
(D.schedule||[]).forEach(r=>{ if(Array.isArray(r)){ put("plan",r[3]); put("plan",r[5]); } });
(D.predictions||[]).forEach(r=>{ put("pred",r[1]); put("pred",r[5]); });
Object.values(D.explainers||{}).forEach(e=>{ ["name","now","min","sum"].forEach(k=>put("exhead",e[k]));
  (e.cast||[]).forEach(c=>{ put("exhead",c[1]); put("exhead",c[2]); });
  ["more","faq","timeline","us","next","why"].forEach(k=>{ const v=e[k]; if(Array.isArray(v)) v.forEach(x=>{ if(typeof x==="string") put("exbody",x); else if(x&&typeof x==="object") Object.values(x).forEach(y=>put("exbody",y)); }); else if(typeof v==="string") put("exbody",v); });
  put("exbody",e.kid); (e.flow||[]).forEach(f=>{ put("exbody",f.t); put("exbody",f.s); put("exbody",f.via); });
  if(e.manga){ put("exbody",e.manga.t); put("exbody",e.manga.sum); (e.manga.p||[]).forEach(pp=>{ put("exbody",pp.h); put("exbody",pp.cap); put("exbody",pp.big); (pp.l||[]).forEach(l=>put("exbody",l[2])); put("exbody",pp.k); }); }
  { const W=v=>{ if(typeof v==="string") put('exbody',v); else if(Array.isArray(v)) v.forEach(W); else if(v&&typeof v==="object") Object.values(v).forEach(W); }; W(e.figs); W(e.usG); }
  put("exbody",e.tell); (e.story||[]).forEach(x=>{ put("exbody",x[0]); put("exbody",x[1]); }); });
(D.corrections||[]).forEach(c=>{ if(Array.isArray(c)) c.forEach(x=>put("corr",x)); else if(c&&typeof c==="object") Object.values(c).forEach(x=>put("corr",x)); });
(D.news||[]).forEach(r=>{ put("news",r[3]); });
const c2={window:{}};vm.createContext(c2);const rd=f=>{try{vm.runInContext(fs.readFileSync(process.argv[3].replace('data.js',f),'utf8'),c2)}catch(e){}};rd('brief.js');rd('picks.js');
Object.entries(c2.window.NEWS_BRIEF||{}).sort((a,b)=>a[0]<b[0]?1:-1).forEach(([k,v])=>put('brief',v));
const P=c2.window.NEWS_PICKS;if(P){ [P.label,P.next].forEach(v=>put('picks',v)); [P.g,P.t].forEach(G=>Object.values(G||{}).forEach(x=>{ put('picks',x.ttl); (x.items||[]).forEach(i=>['k','n','d','t'].forEach(q=>put('picks',i[q]))); })); }
rd('detail.js'); Object.values(c2.window.NEWS_DETAIL||{}).forEach(x=>{ const W=v=>{ if(typeof v==="string") put('detail',v); else if(Array.isArray(v)) v.forEach(W); else if(v&&typeof v==="object") Object.values(v).forEach(W); }; W(x); });
console.log(JSON.stringify(O));'''
io.open('/tmp/_ex.js','w').write(js)
o=subprocess.run(['node','/tmp/_ex.js','--',os.path.join(root,'data.js')],capture_output=True,text=True)
if o.returncode: print(o.stderr[:500]); sys.exit(1)
O=json.loads(o.stdout)
done=set()
for p in [os.path.join(d,'data-en.tsv'),os.path.join(d,'brief-en.tsv')]:
  if os.path.exists(p):
    for ln in io.open(p,encoding='utf-8'):
        if '\t' in ln and not ln.startswith('# '): done.add(re.sub(r'\s+','',ln.split('\t')[0]))
todo={}
for k,v in O.items():
    seen=[];st=set()
    for x in v:
        kk=re.sub(r'\s+','',x)
        k2=re.sub(r'^[^\w\u3040-\u30ff\u3400-\u9fff「『(（]+','',kk)  # 頭の 絵文字は エンジンが 外して 引く
        if kk in done or k2 in done or kk in st: continue
        st.add(kk); seen.append(x)
    todo[k]=seen
json.dump(todo,io.open('/home/claude/w/data_todo.json','w',encoding='utf-8'),ensure_ascii=False)
for k in sorted(todo): print(k,len(todo[k]),sum(len(x) for x in todo[k]))
if len(sys.argv)>1:
    for x in todo.get(sys.argv[1],[])[:int(sys.argv[2]) if len(sys.argv)>2 else 10**9]: print(x)
