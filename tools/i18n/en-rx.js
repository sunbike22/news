[
[/^出典:(.+)$/,function(m){ return "Sources: "+m[1]; }],
[/^(🕒)?(今日|きのう|おととい)?(\d+)\/(\d+)\((.)\)(?:・(.+))?$/,function(m){ return (m[1]?"🕒 ":"")+({"今日":"Today ","きのう":"Yesterday ","おととい":"2 days ago "}[m[2]]||"")+m[3]+"/"+m[4]+" ("+(WD[m[5]]||m[5])+")"+(m[6]?" · "+m[6]:""); }],
[/^(\d+)\/(\d+)\((.)\)(更新|に記録したニュースすべて\((\d+)件\))$/,function(m){ return m[4]==="更新"?"Updated "+m[1]+"/"+m[2]+" ("+(WD[m[3]]||m[3])+")":"All news recorded on "+m[1]+"/"+m[2]+" ("+(WD[m[3]]||m[3])+") ("+m[5]+")"; }],
[/^📚(\d+)\/(\d+)\((.)\)に記録したニュースすべて\((\d+)件\)$/,function(m){ return "📚 All news recorded on "+m[1]+"/"+m[2]+" ("+(WD[m[3]]||m[3])+") ("+m[4]+")"; }],
[/^(朝|昼|午後|夕方|夜)(\d+:\d+)$/,function(m){ return ({"朝":"Morning","昼":"Noon","午後":"Afternoon","夕方":"Evening","夜":"Night"})[m[1]]+" "+m[2]; }],
[/^たとえば:([\s\S]+)$/,function(m,t){ var v=t(m[1]); return "e.g. "+v; }],
[/^📘([A-Za-z][A-Za-z0-9 .&'-]*)=(.+)$/,function(m,t){ return "📘 "+m[1]+" = "+t(m[2]); }],
[/^(.+)を読み上げる$/,function(m,t){ var x=t(m[1]); return 'Read "'+x+'" aloud'; }],
[/^「(.+)」をぜんぶ見る\(#件\)$/,function(m,t){ return 'See all "'+t(m[1])+'" (#)'; }],
[/^(.+)のニュース$/,function(m,t){ var x=t(m[1]); return /[\u3040-\u30ff\u3400-\u9fff]/.test(x)?null:x+" news"; }],
[/^#\/#\(W\)([\s\S]+)$/,function(m,t){ var v=t(m[1]); return "#/# (W) "+v; }],
[/^\(([^()]+)\)$/,function(m,t){ var a=m[1].split("・"); var out=[],ok=0; for(var i=0;i<a.length;i++){ var x=a[i].trim(); var y=MEDIA[x]; if(y){ ok++; out.push(y); } else if(!/[\u3040-\u30ff\u3400-\u9fff]/.test(x)){ out.push(x); } else { var z=t(x); if(z===x) return null; ok++; out.push(z); } } return ok?"("+out.join(", ")+")":null; }],
[/^([^()]+)、こんにちは!$/,function(m){ return m[1].replace(/さん$/,"")+", hello!"; }],
[/^、こんにちは!$/,function(){ return ", hello!"; }]

]