#!/usr/bin/env python3
"""data-en.tsv(日本語<TAB>英語)から ../../i18n-data-en.js を作る。
ニュース・解説・ことば辞典・予定・予測など data.js の中身の英語。
UI の en.tsv とは別(こちらは毎日ふえる)。キーは 空白を取って そろえる。"""
import io,json,os,re
d=os.path.dirname(os.path.abspath(__file__))
dic={}
path=os.path.join(d,'data-en.tsv')
if os.path.exists(path):
    for ln in io.open(path,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln or ln.startswith('# ') or '\t' not in ln: continue
        ja,en=ln.split('\t',1)
        if not en.strip(): continue
        dic[re.sub(r'\s+','',ja)]=en
# data.js の en(サイト更新タスクが書く 3行・ニュース10・解説のひとこと)を 自動で 辞書に 入れる
import subprocess
pair=r'''const fs=require('fs'),vm=require('vm');const ctx={window:{},console};vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),ctx);
const D=ctx.window.NEWS_DATA,E=D.en||{},O={};const S=x=>typeof x==="string"?x.replace(/\*\*/g,"").trim():"";
(D.three||[]).forEach((t,i)=>{ const e=(E.three||[])[i]; if(!e) return; if(S(t.title)&&e.t) O[S(t.title)]=e.t; if(S(t.text)&&e.x) O[S(t.text)]=e.x; });
(D.top10||[]).forEach((t,i)=>{ const e=(E.top10||[])[i]; if(!e) return; if(S(t.title)&&e.t) O[S(t.title)]=e.t; if(S(t.text)&&e.x) O[S(t.text)]=e.x; });
console.log(JSON.stringify(O));'''
io.open('/tmp/_pair.js','w').write(pair)
try:
    r=subprocess.run(['node','/tmp/_pair.js',os.path.join(d,'..','..','data.js')],capture_output=True,text=True)
    if r.returncode==0:
        auto=json.loads(r.stdout); n=0
        for k,v in auto.items():
            kk=re.sub(r'\s+','',k)
            if kk not in dic: dic[kk]=v; n+=1
        print('auto from data.js en:',n)
except Exception as ex: print('auto skip',ex)
out='window.NW_I18N_ADD='+json.dumps(dic,ensure_ascii=False,separators=(',',':'))+';try{if(window.NW_I18N&&window.NW_I18N.add)window.NW_I18N.add(window.NW_I18N_ADD);}catch(e){}'
io.open(os.path.join(d,'..','..','i18n-data-en.js'),'w',encoding='utf-8').write(out)
print('data entries',len(dic),'bytes',len(out.encode('utf-8')))

# 概要の 英語(brief-en.tsv)→ i18n-brief-en.js。いま brief.js にある(直近14日の)概要だけを 出す=軽くするため
bp=os.path.join(d,'brief-en.tsv'); bd={}
if os.path.exists(bp):
    for ln in io.open(bp,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if ln and not ln.startswith('# ') and '\t' in ln:
            a,e=ln.split('\t',1)
            if e.strip(): bd[re.sub(r'\s+','',a)]=e
    js="const v=require('vm'),f=require('fs'),c={window:{}};v.createContext(c);v.runInContext(f.readFileSync(process.argv[1],'utf8'),c);console.log(JSON.stringify(Object.values(c.window.NEWS_BRIEF)))"
    r=subprocess.run(['node','-e',js,os.path.join(d,'..','..','brief.js')],capture_output=True,text=True)
    if r.returncode==0:
        cur={re.sub(r'\s+','',x) for x in json.loads(r.stdout)}; use={k:v for k,v in bd.items() if k in cur}
        io.open(os.path.join(d,'..','..','i18n-brief-en.js'),'w',encoding='utf-8').write('window.NW_BRIEF_EN='+json.dumps(use,ensure_ascii=False,separators=(',',':'))+';')
        print('brief en',len(use),'/',len(cur))
