// transcripts.js - Text page and Google search
function buildTrans(){
  var box = $('[data-table="transcripts"]');
  var wrap = mk('div', null, 'tbl-wrap'), t = mk('table', null, 'xl trc');
  t.createTHead().insertRow(); t.appendChild(document.createElement('tbody')).insertRow();
  wrap.appendChild(t); box.appendChild(wrap);
  var add = mk('button','Add column','back'); add.style.marginTop='0'; add.style.marginBottom='1.2rem';
  add.onclick = async function(){ var n = t.tHead.rows[0].cells.length + 1; await api('POST','/api/transcripts',{text:'', time:'Column '+n}); loadTrans(); };
  box.appendChild(add);
}
function cellText(td){ return (td.innerText !== undefined ? td.innerText : td.textContent).trim(); }
async function loadTrans(){
  var t = $('[data-table="transcripts"] table'), hr = t.tHead.rows[0], br = t.tBodies[0].rows[0];
  var rows = await api('GET','/api/transcripts');
  hr.innerHTML = ''; br.innerHTML = '';
  if(!rows.length){ hr.appendChild(mk('th','Text')); var c0 = br.insertCell(); c0.className='empty'; c0.textContent='No columns yet. Record on the Records page, or press Add column.'; return; }
  rows.forEach(function(r){
    var th = document.createElement('th'), lab = mk('span', r.time || 'Record'); lab.contentEditable = 'true';
    lab.onblur = async function(){ var v = lab.textContent.trim(); if(v !== (r.time||'')){ r.time = v; await api('PUT','/api/transcripts/'+r.id,{time:v}); } };
    var x = btn('\u00d7', async function(){ if(confirm('Delete this column?')){ await api('DELETE','/api/transcripts/'+r.id); loadTrans(); } });
    x.title = 'Delete column';
    var rs = btn('\uD83D\uDD0E', function(){ research(r); }); rs.title = 'Find the topic and research it';
    th.appendChild(lab); th.appendChild(rs); th.appendChild(x); hr.appendChild(th);
    var td = br.insertCell(); td.contentEditable = 'true'; td.textContent = r.text || '';
    td.onblur = async function(){ var v = cellText(td); if(v !== (r.text||'')){ r.text = v; await api('PUT','/api/transcripts/'+r.id,{text:v}); } };
  });
}

// ===== Topic title + Google search =====
function autoTitle(id, text){
  var t = text.replace(/\s+/g,' ').trim().split(' ').slice(0,8).join(' ');
  if(t) api('PUT','/api/transcripts/'+id,{time:t}).then(loadTrans);
}
function research(r){
  var auto = !r.time || /^(Record|Column) \d+$/.test(r.time);
  var q = auto ? (r.text||'').trim().slice(0,100) : r.time;
  if(!q){ say('This column has no text yet.'); return; }
  window.open('https://www.google.com/search?q=' + encodeURIComponent(q), '_blank', 'noopener');
}
