// tables.js - editable Data table
function buildTable(name){
  var box = $('[data-table="'+name+'"]'), cols = CFG[name];
  var wrap = mk('div', null, 'tbl-wrap'), t = mk('table', null, 'xl'), tr = t.createTHead().insertRow();
  var h = mk('th','#','rn'); tr.appendChild(h);
  cols.forEach(function(c){ var th=mk('th', c.l); if(c.w) th.style.width=c.w; tr.appendChild(th); });
  tr.appendChild(mk('th','Actions')); t.appendChild(document.createElement('tbody'));
  wrap.appendChild(t); box.appendChild(wrap);
  var form = mk('div', null, 'addrow');
  cols.forEach(function(c){
    var i = document.createElement('input'); i.dataset.k = c.k; i.placeholder = c.l;
    if(c.t==='image'){ i.type='file'; i.accept='image/*'; }
    form.appendChild(i);
  });
  box.appendChild(form);
  var add = mk('button','Add row','back'); add.style.marginTop='0'; add.style.marginBottom='1.2rem';
  add.onclick = async function(){
    var d = {}, any = false;
    for(var i=0;i<cols.length;i++){
      var c=cols[i], inp=form.querySelector('[data-k="'+c.k+'"]');
      if(c.t==='image'){ var f=inp.files[0]; d[c.k] = f ? await upload(f, extOf(f)) : ''; }
      else d[c.k] = inp.value.trim();
      if(d[c.k]) any = true;
    }
    if(!any) return;
    if(!d.time && cols.some(function(c){ return c.k==='time'; })) d.time = now();
    await api('POST','/api/'+name, d);
    form.querySelectorAll('input').forEach(function(x){ x.value=''; });
    load(name);
  };
  box.appendChild(add);
}
async function load(name){
  var cols = CFG[name], tb = $('[data-table="'+name+'"] tbody');
  var rows = await api('GET','/api/'+name);
  tb.innerHTML = '';
  if(!rows.length){ var c0=tb.insertRow().insertCell(); c0.colSpan=cols.length+2; c0.className='empty'; c0.textContent='No rows yet. Add one below.'; return; }
  rows.forEach(function(r, i){
    var tr = tb.insertRow(); var n = tr.insertCell(); n.className='rn'; n.textContent = i+1;
    cols.forEach(function(c){
      var td = tr.insertCell();
      if(c.t==='image'){
        if(r[c.k]){ var im=new Image(); im.src=r[c.k]; im.alt=''; td.appendChild(im); }
        var f = document.createElement('input'); f.type='file'; f.accept='image/*';
        f.onchange = async function(){ if(!f.files[0]) return;
          var u = await upload(f.files[0], extOf(f.files[0])); var o={}; o[c.k]=u;
          await api('PUT','/api/'+name+'/'+r.id, o); load(name); };
        td.appendChild(f);
      } else {
        td.contentEditable = 'true'; td.textContent = r[c.k] || '';
        td.onblur = async function(){ var v=td.textContent.trim();
          if(v !== (r[c.k]||'')){ var o={}; o[c.k]=v; r[c.k]=v; await api('PUT','/api/'+name+'/'+r.id, o); load(name); } };
      }
    });
    var ta = tr.insertCell();
    cols.forEach(function(c){ if(c.t==='link' && /^https?:\/\//.test(r[c.k]||'')){
      var a=mk('a','Open link'); a.href=r[c.k]; a.target='_blank'; a.rel='noopener'; ta.appendChild(a); ta.appendChild(document.createElement('br')); } });
    ta.appendChild(btn('Delete', async function(){ if(confirm('Delete this row?')){ await api('DELETE','/api/'+name+'/'+r.id); load(name); } }));
  });
}
