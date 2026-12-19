// main.js - start the site
function refresh(){
  var a = document.activeElement;
  if(a && (a.isContentEditable || a.tagName==='INPUT' || a.tagName==='TEXTAREA')) return; // don't interrupt typing
  var page = (document.querySelector('.sheet.active')||{}).id;
  if(page==='data') load(page);
  if(page==='transcripts') loadTrans();
  var playing = Array.prototype.some.call(document.querySelectorAll('#recTable audio'), function(x){ return !x.paused; });
  if(page==='records' && btnStop.disabled && !playing) loadRecords();
}
setInterval(refresh, 10000);   // new data from other devices appears within 10 seconds

if(!SB){ var mm=$('#msg'); mm.style.background='#8a6d00'; say('Supabase is not set up yet. Saving in this browser only. Put your project URL and anon key near the top of the script.'); }
buildTable('data'); buildTrans();
show(location.hash.slice(1) || 'home');
