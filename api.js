// api.js - storage layer: Supabase, or the browser (localStorage) as a fallback
// When the page is opened as a plain file (no server), rows are kept in this browser instead.
var LOCAL = true;
function lsGet(t){ try{ return JSON.parse(localStorage.getItem('a4_'+t) || '[]'); }catch(e){ return []; } }
function lsSet(t, rows){ try{ localStorage.setItem('a4_'+t, JSON.stringify(rows)); }
  catch(e){ say('Browser storage is full. Delete some rows, or run python server.py for unlimited storage.'); throw e; } }
async function lsApi(method, url, body){
  if(url.indexOf('/api/upload') === 0){
    return {url: await new Promise(function(res){ var fr=new FileReader(); fr.onload=function(){ res(fr.result); }; fr.readAsDataURL(body); })};
  }
  var m = /^\/api\/(\w+)(?:\/(\d+))?$/.exec(url), t = m[1], id = m[2] ? +m[2] : 0, rows = lsGet(t);
  if(method === 'GET') return rows;
  if(method === 'POST'){ var nid = rows.reduce(function(a,r){ return Math.max(a, r.id); }, 0) + 1;
    rows.push(Object.assign({id:nid}, body)); lsSet(t, rows); return {id:nid}; }
  if(method === 'PUT'){ rows.forEach(function(r){ if(r.id === id) Object.assign(r, body); }); lsSet(t, rows); return {ok:true}; }
  if(method === 'DELETE'){ lsSet(t, rows.filter(function(r){ return r.id !== id; })); return {ok:true}; }
}
var SB = (window.supabase && /^https:\/\/.+\.supabase\.co/.test(SUPABASE_URL) && SUPABASE_KEY.indexOf('YOUR-') !== 0) ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
async function sbApi(method, url, body){
  try{
    if(url.indexOf('/api/upload') === 0){
      var ext = (/ext=(\w+)/.exec(url) || [0,'bin'])[1];
      var path = Date.now() + '-' + Math.random().toString(36).slice(2,8) + '.' + ext;
      var up = await SB.storage.from(BUCKET).upload(path, body, {contentType: (body.type || 'application/octet-stream').split(';')[0]});
      if(up.error) throw up.error;
      return {url: SB.storage.from(BUCKET).getPublicUrl(path).data.publicUrl};
    }
    var m = /^\/api\/(\w+)(?:\/(\d+))?$/.exec(url), tbl = 'a4_' + m[1], id = m[2], r;
    if(method === 'GET'){ r = await SB.from(tbl).select('*').order('id'); }
    else if(method === 'POST'){ r = await SB.from(tbl).insert(body).select('id').single(); }
    else if(method === 'PUT'){ r = await SB.from(tbl).update(body).eq('id', +id); }
    else if(method === 'DELETE'){ r = await SB.from(tbl).delete().eq('id', +id); }
    if(r.error) throw r.error;
    return method === 'GET' ? r.data : (method === 'POST' ? r.data : {ok:true});
  }catch(e){ say('Supabase error: ' + ((e && e.message) || e)); throw e; }
}
async function localApi(method, url, body){ return SB ? sbApi(method, url, body) : lsApi(method, url, body); }

async function api(method, url, body){
  if(LOCAL) return localApi(method, url, body);
  var opt = {method:method};
  if(body instanceof Blob) opt.body = body;
  else if(body){ opt.headers={'Content-Type':'application/json'}; opt.body=JSON.stringify(body); }
  var r;
  try{ r = await fetch(url, opt); }
  catch(e){ say(location.protocol==='file:' ? 'Open this site at http://localhost:8000 after running: python server.py (do not double-click index.html)' : 'Cannot reach the server. Start it with: python server.py'); throw e; }
  if(!r.ok){ say('Server error '+r.status); throw new Error(r.status); }
  say(''); return r.json();
}
async function upload(file, ext){ return (await api('POST','/api/upload?ext='+ext, file)).url; }
