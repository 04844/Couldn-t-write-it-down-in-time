// records.js - record sound and save it
var mr, chunks, stream, t0, tick, sr, finalTxt = '';
var recStatus=$('#recStatus'), liveTxt=$('#liveTxt'), btnRec=$('#btnRec'), btnStop=$('#btnStop');
var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if(!SR) $('#srLabel').style.display = 'none';

async function loadRecords(){
  var rows = await api('GET','/api/records'), tb = $('#recTable tbody');
  tb.innerHTML = '';
  if(!rows.length){ var c0=tb.insertRow().insertCell(); c0.colSpan=4; c0.className='empty'; c0.textContent='No recordings yet. Press Record.'; return; }
  rows.forEach(function(r, i){
    var tr = tb.insertRow(); var n = tr.insertCell(); n.className='rn'; n.textContent = r.id;
    tr.insertCell().textContent = r.time + ' (' + fmt(+r.dur || 0) + ')';
    var au = document.createElement('audio'); au.controls = true; au.src = r.audio; au.preload = 'none';
    tr.insertCell().appendChild(au);
    var ta = tr.insertCell();
    var a = mk('a','Download'); a.href = r.audio; a.download = 'record-'+r.id; ta.appendChild(a); ta.appendChild(document.createElement('br'));
    ta.appendChild(btn('Delete', async function(){ if(confirm('Delete this recording?')){ await api('DELETE','/api/records/'+r.id); loadRecords(); } }));
  });
}
async function startRec(){
  try{ stream = await navigator.mediaDevices.getUserMedia({audio:true}); }
  catch(e){ recStatus.textContent='Cannot use the microphone. Allow access, and open the site as http://localhost:8000 or over https.'; return; }
  chunks = []; finalTxt = ''; liveTxt.textContent = '';
  mr = new MediaRecorder(stream);
  mr.ondataavailable = function(e){ if(e.data.size) chunks.push(e.data); };
  mr.onstop = function(){
    stream.getTracks().forEach(function(t){ t.stop(); });
    var dur = (Date.now()-t0)/1000, type = mr.mimeType || 'audio/webm';
    setTimeout(async function(){
      recStatus.textContent = 'Saving...';
      var url = await upload(new Blob(chunks,{type:type}), type.indexOf('mp4')>-1 ? 'm4a' : 'webm');
      var rec = await api('POST','/api/records',{time:now(), dur:dur, audio:url});
      var tc = await api('POST','/api/transcripts',{text:finalTxt.trim(), time:'Record '+rec.id});
      if(finalTxt.trim()) autoTitle(tc.id, finalTxt.trim());
      liveTxt.textContent=''; recStatus.textContent = 'Saved as Record '+rec.id+'. A new column was added on the Text page.'; loadRecords();
    }, 700);
  };
  if(SR && $('#useSR').checked){
    sr = new SR(); sr.lang='th-TH'; sr.continuous=true; sr.interimResults=true;
    sr.onresult = function(e){ var it=''; for(var i=e.resultIndex;i<e.results.length;i++){
      if(e.results[i].isFinal) finalTxt += e.results[i][0].transcript+'\n'; else it += e.results[i][0].transcript; }
      liveTxt.textContent = finalTxt + it; };
    sr.onerror = function(){}; try{ sr.start(); }catch(e){}
  }
  mr.start(); t0 = Date.now(); btnRec.disabled = true; btnStop.disabled = false;
  tick = setInterval(function(){ recStatus.textContent = 'Recording ' + fmt((Date.now()-t0)/1000); }, 300);
}
function stopRec(){
  clearInterval(tick);
  if(sr){ try{ sr.stop(); }catch(e){} sr = null; }
  if(mr && mr.state !== 'inactive') mr.stop();
  btnRec.disabled = false; btnStop.disabled = true;
}
btnRec.onclick = startRec; btnStop.onclick = stopRec;
