#!/usr/bin/env python3
"""en.tsv(日本語<TAB>英語)・en-rx.js(型)・engine.js から ../../i18n-en.js を作る。キーは 空白を ぜんぶ 取って そろえる。"""
import io,json,os,re,sys
d=os.path.dirname(os.path.abspath(__file__))
dic={}; dup=0
for ln in io.open(os.path.join(d,'en.tsv'),encoding='utf-8'):
    ln=ln.rstrip('\n')
    if not ln or ln.startswith('# ') or '\t' not in ln: continue
    ja,en=ln.split('\t',1); k=re.sub(r'\s+','',ja)
    if k in dic and dic[k]!=en: dup+=1
    dic[k]=en
eng=io.open(os.path.join(d,'engine.js'),encoding='utf-8').read()
rx=io.open(os.path.join(d,'en-rx.js'),encoding='utf-8').read().strip()
eng=eng.replace('/*DICT*/{}/*END*/',json.dumps(dic,ensure_ascii=False,separators=(',',':'))).replace('/*RX*/[]/*END*/',rx)
io.open(os.path.join(d,'..','..','i18n-en.js'),'w',encoding='utf-8').write(eng)
print('entries',len(dic),'dup',dup,'bytes',len(eng.encode('utf-8')))
