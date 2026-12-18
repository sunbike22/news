/* まいにちニュース帳 — 英語表示(2026-12-18)。tools/i18n/build.py が en.tsv・en-rx.js と この engine.js から i18n-en.js を作る。手で i18n-en.js を 書きかえない。
   しくみ: 画面に 出た 日本語の 文字を、辞書(ぴったり 同じ文 → 英語)と 型(数字や 名前の 入る文)で 置きかえる。辞書に ない文は 日本語の まま(ニュースの 中身など)。 */
(function(){
"use strict";
var DICT=/*DICT*/{}/*END*/;
var JA=/[\u3040-\u30ff\u3400-\u9fff]/;
var CORE=/^([^\u3040-\u30ff\u3400-\u9fffA-Za-z0-9「(#{]*)([\s\S]*?)([^\u3040-\u30ff\u3400-\u9fffA-Za-z0-9。!?!?)」…#}]*)$/;
var WD={"月":"Mon","火":"Tue","水":"Wed","木":"Thu","金":"Fri","土":"Sat","日":"Sun"};
var PETS=["よむまる","みけまる","けろまる","ももまる","ぺんまる","こんまる","わんまる"]; try{ var me=JSON.parse(localStorage.getItem("nw-me")||"{}"); if(me&&me.pet&&me.pet.name) PETS.unshift(String(me.pet.name)); }catch(e){}
function key(s){ return s.replace(/\s+/g,""); }
var miss=new Set(), memo=new Map(), done=new Set();
function t(s){ if(s==null||!JA.test(s)) return s; var k=key(s); if(!k) return s; if(memo.has(k)) return memo.get(k)==null?s:memo.get(k);
  var v=DICT[k];
  if(v==null){ for(var i=0;i<RX.length;i++){ var m=k.match(RX[i][0]); if(m){ try{ v=RX[i][1](m,t); }catch(e){ v=null; } if(v!=null) break; } } }
  if(v==null){ /* 名前・数字・曜日を しるしに 置きかえてから 引く({P}=ペットの名前・#=数字・(W)=曜日) */
    var pn=null, nums=[], wds=[], kn=k; for(var j=0;j<PETS.length;j++){ if(PETS[j]&&kn.indexOf(PETS[j])>=0){ pn=PETS[j]; kn=kn.split(pn).join("{P}"); break; } }
    kn=kn.replace(/\d+(?:[.,]\d+)*/g,function(x){ nums.push(x); return "#"; }).replace(/#\((月|火|水|木|金|土|日)\)/g,function(x,w){ wds.push(w); return "#(W)"; });
    var hit=DICT[kn], pre="", post="";
    if(hit==null){ var c=kn.match(CORE); if(c&&c[2]&&c[2]!==kn&&DICT[c[2]]!=null){ hit=DICT[c[2]]; pre=c[1]; post=c[3]; } }
    if(hit!=null){ var full=pre+(pre&&!/\s$/.test(pre)?" ":"")+hit+post, ni=0, wi=0; var pc=(pre.match(/#/g)||[]).length; /* 前の かざりに ある # も 順に うめる */
      v=full.replace(/\(W\)/g,function(){ var w=wds[wi++]; return "("+(WD[w]||w||"")+")"; }).replace(/#/g,function(){ var x=nums[ni++]; return x==null?"":x; }).replace(/\{P\}/g,pn||""); } }
  memo.set(k,v==null?null:v); if(v==null){ if(miss.size<20000&&!done.has(k)) miss.add(k); return s; } done.add(key(v)); return v; }
var RX=/*RX*/[]/*END*/;
var ATTRS=["placeholder","aria-label","title","alt"];
function skip(el){ return !el||el.nodeType!==1||el.tagName==="SCRIPT"||el.tagName==="STYLE"||el.tagName==="TEXTAREA"||(el.closest&&el.closest("[data-noi18n],[lang=ja]")); }
function walk(n){ if(!n) return; if(n.nodeType===3){ var p=n.parentNode; if(!p||skip(p)) return; var s=n.nodeValue; if(s&&JA.test(s)){ var lead=s.match(/^\s*/)[0], tail=s.match(/\s*$/)[0]; var v=t(s); if(v!==s) n.nodeValue=lead+v+tail; } return; }
  if(n.nodeType!==1||skip(n)) return;
  for(var a=0;a<ATTRS.length;a++){ var x=n.getAttribute&&n.getAttribute(ATTRS[a]); if(x&&JA.test(x)){ var y=t(x); if(y!==x) n.setAttribute(ATTRS[a],y); } }
  for(var c=n.firstChild;c;c=c.nextSibling) walk(c); }
var busy=false;
function start(){ walk(document.body); try{ if(JA.test(document.title)) document.title=t(document.title); }catch(e){}
  new MutationObserver(function(L){ if(busy) return; busy=true; try{ for(var i=0;i<L.length;i++){ var m=L[i]; if(m.type==="characterData") walk(m.target); else if(m.type==="attributes") { var el=m.target, x=el.getAttribute(m.attributeName); if(x&&JA.test(x)&&!skip(el)){ var y=t(x); if(y!==x) el.setAttribute(m.attributeName,y); } } else for(var j=0;j<m.addedNodes.length;j++) walk(m.addedNodes[j]); } }finally{ busy=false; } }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS}); }
window.NW_I18N={lang:"en",t:t,miss:miss,dict:DICT,walk:walk};
if(document.body) start(); else document.addEventListener("DOMContentLoaded",start);
})();
