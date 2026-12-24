/* まいにちニュース帳 — 英語表示(2026-12-18)。tools/i18n/build.py が en.tsv・en-rx.js と この engine.js から i18n-en.js を作る。手で i18n-en.js を 書きかえない。
   しくみ: 画面に 出た 日本語の 文字を、辞書(ぴったり 同じ文 → 英語)と 型(数字や 名前の 入る文)で 置きかえる。辞書に ない文は 日本語の まま(ニュースの 中身など)。 */
(function(){
"use strict";
var DICT=/*DICT*/{}/*END*/;
try{ if(window.NW_I18N_ADD) for(var _k in window.NW_I18N_ADD) if(DICT[_k]==null) DICT[_k]=window.NW_I18N_ADD[_k]; }catch(e){}
var JA=/[\u3040-\u30ff\u3400-\u9fff]/;
var CORE=/^([^\u3040-\u30ff\u3400-\u9fffA-Za-z0-9「(#{]*)([\s\S]*?)([^\u3040-\u30ff\u3400-\u9fffA-Za-z0-9。!?!?)」…#}]*)$/;
var MEDIA={"共同":"Kyodo","時事":"Jiji","朝日":"Asahi","読売":"Yomiuri","毎日":"Mainichi","産経":"Sankei","日経":"Nikkei","東京新聞":"Tokyo Shimbun","中日新聞":"Chunichi","北海道新聞":"Hokkaido Shimbun","河北新報":"Kahoku Shimpo","信濃毎日":"Shinano Mainichi","京都新聞":"Kyoto Shimbun","神戸新聞":"Kobe Shimbun","中国新聞":"Chugoku Shimbun","西日本新聞":"Nishinippon","沖縄タイムス":"Okinawa Times","琉球新報":"Ryukyu Shimpo","時事通信":"Jiji","共同通信":"Kyodo","日刊スポーツ":"Nikkan Sports","スポーツ報知":"Sports Hochi","デイリー":"Daily Sports","スポニチ":"Sponichi","サンスポ":"Sanspo","東スポ":"Tokyo Sports","朝日新聞":"Asahi","読売新聞":"Yomiuri","毎日新聞":"Mainichi","産経新聞":"Sankei","日本経済新聞":"Nikkei","テレ朝":"TV Asahi","テレ東":"TV Tokyo","日テレ":"Nippon TV","フジ":"Fuji TV","ロイター":"Reuters","アルジャジーラ":"Al Jazeera","ユーロニュース":"Euronews","ワシントン・ポスト":"Washington Post","時事・共同":"Jiji, Kyodo","気象庁":"JMA","気象庁発表":"JMA announcement","国土交通省":"MLIT","文部科学省":"MEXT","厚生労働省":"MHLW","経済産業省":"METI","総務省":"MIC","防衛省":"Ministry of Defense","外務省":"MOFA","財務省":"Ministry of Finance","内閣府":"Cabinet Office","デジタル庁":"Digital Agency","官邸":"Prime Minister's Office","株探":"Kabutan","テレビ朝日":"TV Asahi","テクノエッジ":"TechnoEdge","トレーダーズ・ウェブ":"Traders Web","日経クロステック":"Nikkei xTECH","中央日報":"JoongAng Ilbo","日テレNEWS":"Nippon TV News","テレ東BIZ":"TV Tokyo BIZ","静岡新聞":"Shizuoka Shimbun","琉球放送":"RBC Ryukyu Broadcasting","下野新聞":"Shimotsuke Shimbun","上毛新聞":"Jomo Shimbun","オリコン":"Oricon","映画.com":"Eiga.com","ブルームバーグ":"Bloomberg","フィスコ":"Fisco","みんかぶ":"Minkabu","聯合ニュース":"Yonhap","各自治体":"local governments"};
var WD={"月":"Mon","火":"Tue","水":"Wed","木":"Thu","金":"Fri","土":"Sat","日":"Sun"};
var PETS=["ふしぎなたまご","よむまる","みけまる","けろまる","ももまる","ぺんまる","こんまる","わんまる"]; try{ var me=JSON.parse(localStorage.getItem("nw-me")||"{}"); if(me&&me.pet&&me.pet.name) PETS.unshift(String(me.pet.name)); }catch(e){}
function key(s){ return s.replace(/\s+/g,""); }
/* 絵文字つきの 見出し(🏛️ 衆院の…)は、絵文字を 取った 形でも 引ける ように する */
function coreAdd(o){ for(var k in o){ var c=k.match(CORE); if(c&&c[2]&&c[2]!==k&&c[2].length>7&&DICT[c[2]]==null&&!/#/.test(c[1])) DICT[c[2]]=String(o[k]).replace(/^[^A-Za-z0-9"'$#(“]+/,""); } }
/* 出典の ならび(時事 12/23・NHK 12/23)と 社名だけの 札 */
var MRX=null; function media(k){ if(k.length>160||/[。、「」]/.test(k)) return null; var P=k.replace(/^(出典|出典:|出典：)/,"").split("・"), hit=0; var o=P.map(function(p){ var m=p.match(/^(.*?)((?:\d{1,2}\/\d{1,2}|\d{4}-\d\d-\d\d)?.*)$/); var q=p.match(/^([^\d(（]+)(.*)$/); if(!q) return p; var n=q[1], r=q[2]; if(MEDIA[n]){ hit++; return MEDIA[n]+(r?" "+r:""); } return n+(r?" "+r:""); }); if(!hit) return null; if(P.length>1&&hit<P.length/2&&!/[A-Za-z]/.test(k)) return null; return (/^出典/.test(k)?"Sources: ":"")+o.join(", "); }
var miss=new Set(), memo=new Map(), done=new Set();
function t(s){ if(s==null||!JA.test(s)) return s; var k=key(s); if(!k) return s; if(memo.has(k)) return memo.get(k)==null?s:memo.get(k);
  var wm=k.match(/^[(（](月|火|水|木|金|土|日)[)）]$/); if(wm){ memo.set(k,"("+WD[wm[1]]+")"); return "("+WD[wm[1]]+")"; }
  var v=DICT[k];
  if(v==null){ var c0=k.match(CORE); if(c0&&c0[2]&&c0[2]!==k&&c0[2].length>7&&DICT[c0[2]]!=null) v=c0[1]+(c0[1]&&!/\s$/.test(c0[1])?" ":"")+DICT[c0[2]]+c0[3]; }
  if(v==null){ for(var i=0;i<RX.length;i++){ var m=k.match(RX[i][0]); if(m){ try{ v=RX[i][1](m,t); }catch(e){ v=null; } if(v!=null) break; } } }
  if(v==null) v=media(k);
  if(v==null){ /* 名前・数字・曜日を しるしに 置きかえてから 引く({P}=ペットの名前・#=数字・(W)=曜日) */
    var pn=null, nums=[], wds=[], kn=k; for(var j=0;j<PETS.length;j++){ if(PETS[j]&&kn.indexOf(PETS[j])>=0){ pn=PETS[j]; kn=kn.split(pn).join("{P}"); break; } }
    kn=kn.replace(/\d+(?:[.,]\d+)*/g,function(x){ nums.push(x); return "#"; }).replace(/#\((月|火|水|木|金|土|日)\)/g,function(x,w){ wds.push(w); return "#(W)"; });
    var hit=DICT[kn], pre="", post="";
    if(hit==null){ var c=kn.match(CORE); if(c&&c[2]&&c[2]!==kn&&DICT[c[2]]!=null){ hit=DICT[c[2]]; pre=c[1]; post=c[3]; } }
    if(hit!=null){ var full=pre+(pre&&!/\s$/.test(pre)?" ":"")+hit+post, ni=0, wi=0; var pc=(pre.match(/#/g)||[]).length; /* 前の かざりに ある # も 順に うめる */
      v=full.replace(/\(W\)/g,function(){ var w=wds[wi++]; return "("+(WD[w]||w||"")+")"; }).replace(/#/g,function(){ var x=nums[ni++]; return x==null?"":x; }).replace(/\{P\}/g,pn?(DICT[key(pn)]||pn):""); } }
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
function add(m){ if(!m) return 0; var n=0; for(var k in m){ var kk=key(k); if(DICT[kk]==null){ DICT[kk]=m[k]; n++; } } coreAdd(m); memo.clear(); try{ walk(document.body); }catch(e){} return n; }
try{ coreAdd(window.NW_I18N_ADD||{}); }catch(e){}
window.NW_I18N={lang:"en",t:t,add:add,miss:miss,dict:DICT,walk:walk};
if(document.body) start(); else document.addEventListener("DOMContentLoaded",start);
})();
