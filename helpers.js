// helpers.js - small shared functions
function $(s, r){ return (r || document).querySelector(s); }
function now(){ var d=new Date(), p=function(n){return String(n).padStart(2,'0');};
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes()); }
function fmt(s){ var m=Math.floor(s/60), x=Math.floor(s%60); return m+':'+(x<10?'0':'')+x; }
function say(t){ $('#msgText').textContent = t; $('#msg').hidden = !t; }
$('#msgX').onclick = function(){ $('#msg').hidden = true; };
function readDataUrl(b){ return new Promise(function(res){ var fr=new FileReader(); fr.onload=function(){ res(fr.result); }; fr.readAsDataURL(b); }); }
function extOf(f){ var m=/\.(\w+)$/.exec(f.name||''); return m ? m[1] : 'bin'; }
function mk(tag, text, cls){ var e=document.createElement(tag); if(text!=null) e.textContent=text; if(cls) e.className=cls; return e; }
function btn(text, fn){ var b=mk('button', text, 'link'); b.onclick=fn; return b; }
