
(function(){
  // theme toggle (persisted)
  var root=document.documentElement;
  var toggle=document.querySelector('[data-theme-toggle]');
  function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem('dip-theme',t);}catch(e){}}
  if(toggle){toggle.addEventListener('click',function(){
    setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark');});}

  // live Dhaka clock
  function tick(){
    try{
      var t=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Dhaka',hour:'numeric',minute:'2-digit'});
      document.querySelectorAll('[data-dhaka-time]').forEach(function(el){el.textContent='Dhaka \u2022 '+t;});
    }catch(e){}
  }
  tick(); setInterval(tick,30000);

  // reveal on scroll
  var items=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});},{threshold:.08});
    items.forEach(function(el){io.observe(el);});
  }else{items.forEach(function(el){el.classList.add('in');});}

  // carousel
  var track=document.querySelector('[data-carousel-track]');
  if(track){
    var idx=0, prev=document.querySelector('[data-carousel-prev]'), next=document.querySelector('[data-carousel-next]');
    function step(){var s=track.children[0];return s?s.getBoundingClientRect().width+20:0;}
    function go(i){var max=track.children.length-1;idx=Math.max(0,Math.min(max,i));
      track.style.transform='translateX('+(-idx*step())+'px)';
      if(prev)prev.disabled=idx===0; if(next)next.disabled=idx===max;}
    if(prev)prev.addEventListener('click',function(){go(idx-1);});
    if(next)next.addEventListener('click',function(){go(idx+1);});
    window.addEventListener('resize',function(){go(idx);});
    go(0);
  }

  // work filters
  var grid=document.querySelector('[data-work-grid]');
  if(grid){
    var pills=document.querySelectorAll('[data-filter]');
    function apply(cat){
      pills.forEach(function(p){p.classList.toggle('active',p.getAttribute('data-filter')===cat);});
      grid.querySelectorAll('.card').forEach(function(c){
        c.style.display=(cat==='all'||c.getAttribute('data-cat')===cat)?'':'none';});
      try{var u=new URL(window.location.href);
        if(cat==='all'){u.searchParams.delete('category');}else{u.searchParams.set('category',cat);}
        history.replaceState(null,'',u);}catch(e){}
    }
    pills.forEach(function(p){p.addEventListener('click',function(){apply(p.getAttribute('data-filter'));});});
    var start='all';
    try{var q=new URLSearchParams(window.location.search).get('category');
      if(q==='webflow'||q==='client')start=q;}catch(e){}
    apply(start);
  }

  // FAQ accordion (one open at a time)
  document.querySelectorAll('.faq-item').forEach(function(item){
    var q=item.querySelector('.faq-q'), a=item.querySelector('.faq-a');
    q.addEventListener('click',function(){
      var was=item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(o){
        o.classList.remove('open');o.querySelector('.faq-a').style.maxHeight='0';});
      if(!was){item.classList.add('open');a.style.maxHeight=a.scrollHeight+'px';}
    });
  });

  // contact modal
  var overlay=document.querySelector('[data-modal-overlay]');
  function openModal(){if(overlay){overlay.classList.add('open');document.body.style.overflow='hidden';}}
  function closeModal(){if(overlay){overlay.classList.remove('open');document.body.style.overflow='';}}
  document.querySelectorAll('[data-open-modal]').forEach(function(b){
    b.addEventListener('click',function(e){e.preventDefault();openModal();});});
  if(overlay){
    overlay.addEventListener('click',function(e){if(e.target===overlay)closeModal();});
    var x=overlay.querySelector('[data-modal-close]'); if(x)x.addEventListener('click',closeModal);
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeModal();});
    var form=overlay.querySelector('[data-contact-form]');
    if(form)form.addEventListener('submit',function(e){
      e.preventDefault();
      var g=function(n){var f=form.querySelector('[name="'+n+'"]');return f?f.value.trim():'';};
      var subject=encodeURIComponent('New project enquiry \u2014 '+g('name'));
      var body=encodeURIComponent('Name: '+g('name')+'\nEmail: '+g('email')+'\nNeed: '+g('need')+'\nBudget: '+g('budget')+'\n\n'+g('message'));
      window.location.href='mailto:dipdey155@gmail.com?subject='+subject+'&body='+body;
      closeModal();
    });
  }
})();
