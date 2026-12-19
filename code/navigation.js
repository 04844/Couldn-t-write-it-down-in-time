// navigation.js - page switching and theme
var NAV = [['home','Home'],['data','Data'],['records','Records'],['transcripts','Transcripts']];
function show(id){
  var found = false;
  document.querySelectorAll('.sheet').forEach(function(s){ var on=s.id===id; s.classList.toggle('active', on); if(on) found=true; });
  if(!found) return show('home');
  window.scrollTo(0,0);
  if(location.hash !== '#'+id) history.replaceState(null,'','#'+id);
  refresh();
}
document.querySelectorAll('[data-nav]').forEach(function(n){
  var page = n.closest('.sheet').id;
  n.appendChild(mk('b','My A4 Site'));
  NAV.forEach(function(x){ var b=btn(x[1]); b.dataset.go=x[0]; if(x[0]===page) b.setAttribute('aria-current','page'); n.appendChild(b); });
});
document.addEventListener('click', function(e){ var t=e.target.closest('[data-go]'); if(t) show(t.dataset.go); });
window.addEventListener('hashchange', function(){ show(location.hash.slice(1) || 'home'); });
$('#themeBtn').onclick = function(){
  var r=document.documentElement, t=r.dataset.theme;
  var dark = t==='dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches);
  r.dataset.theme = dark ? 'light' : 'dark';
};
