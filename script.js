// Reveal on scroll + live Dhaka time in the footer.
(function(){
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); } });
    },{threshold:.12});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('visible'); }); }
  function tick(){
    try{
      var t=new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
      document.querySelectorAll('[data-dhaka-time]').forEach(function(el){ el.textContent='Dhaka '+t; });
    }catch(e){}
  }
  tick(); setInterval(tick,1000);
})();
