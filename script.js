(function(){
  // theme toggle (persisted)
  var root=document.documentElement;
  var toggle=document.querySelector('[data-theme-toggle]');
  function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem('dip-theme',t);}catch(e){}}
  if(toggle){toggle.addEventListener('click',function(){
    setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark');});}

  // sound toggle (Personia: on by default, persisted; soft click on interactions)
  var soundOn=true;
  try{soundOn=localStorage.getItem('dip-sound')!=='off';}catch(e){}
  var sound=document.querySelector('[data-sound-toggle]');
  function applySound(){
    if(sound){sound.classList.toggle('muted',!soundOn);
      sound.setAttribute('aria-label',soundOn?'Turn sound off':'Turn sound on');}
    try{localStorage.setItem('dip-sound',soundOn?'on':'off');}catch(e){}
  }
  var actx=null;
  function blip(){
    if(!soundOn)return;
    try{
      if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
      if(actx.state==='suspended')actx.resume();
      var t=actx.currentTime;
      var o=actx.createOscillator(), g=actx.createGain();
      o.type='sine'; o.frequency.setValueAtTime(880,t);
      o.frequency.exponentialRampToValueAtTime(520,t+0.05);
      g.gain.setValueAtTime(0.06,t);
      g.gain.exponentialRampToValueAtTime(0.0001,t+0.07);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t+0.08);
    }catch(e){}
  }
  if(sound){sound.addEventListener('click',function(){
    soundOn=!soundOn; applySound();
    if(soundOn)blip();
  });}
  document.addEventListener('click',function(e){
    if(!soundOn||!e.target||!e.target.closest)return;
    if(e.target.closest('[data-sound-toggle]'))return;
    if(e.target.closest('button,a,[role="button"]'))blip();
  });
  applySound();

  // Dhaka time helpers
  function dhakaHour(){
    try{return Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Dhaka',hour:'numeric',hourCycle:'h23'}).format(new Date()));}
    catch(e){return 12;}
  }
  function dhakaStatus(){
    var h=dhakaHour();
    return (h>=9&&h<18)?'Online':'Offline \u00b7 back at 9 AM';
  }
  function tick(){
    try{
      var now=new Date();
      var t=now.toLocaleTimeString('en-US',{timeZone:'Asia/Dhaka',hour:'numeric',minute:'2-digit'});
      document.querySelectorAll('[data-dhaka-time]').forEach(function(el){el.textContent='Dhaka \u2022 '+t;});
      var d=now.toLocaleDateString('en-US',{timeZone:'Asia/Dhaka',weekday:'short',month:'short',day:'numeric'});
      document.querySelectorAll('[data-dhaka-date]').forEach(function(el){el.textContent='Dhaka '+d;});
      var s=dhakaStatus();
      document.querySelectorAll('[data-dhaka-status]').forEach(function(el){el.textContent=s;});
    }catch(e){}
  }
  tick(); setInterval(tick,30000);

  // footer time pop-up (local time in Dhaka vs the visitor's time)
  function fmtHour(h){
    h=((h%24)+24)%24;
    var hr=Math.floor(h), min=Math.round((h-hr)*60);
    if(min===60){hr=(hr+1)%24;min=0;}
    var ap=hr>=12?'PM':'AM', h12=hr%12; if(h12===0)h12=12;
    return h12+(min?':'+(min<10?'0':'')+min:'')+' '+ap;
  }
  function fmtDiffH(h){
    var m=Math.round(Math.abs(h)*60);
    if(m<60)return m+'m';
    var hh=Math.floor(m/60), mm=m%60;
    return hh+'h'+(mm?' '+mm+'m':'');
  }
  function bandSegs(startH,endH){
    var s=((startH%24)+24)%24, e=((endH%24)+24)%24, out=[];
    if(e>s){out.push({l:s/24*100,w:(e-s)/24*100});}
    else if(e<s){out.push({l:s/24*100,w:(24-s)/24*100});out.push({l:0,w:e/24*100});}
    return out;
  }
  function renderTimePop(){
    var chart=document.querySelector('[data-time-chart]');
    var over=document.querySelector('[data-time-overlap]');
    if(!chart&&!over)return;
    var vo=-new Date().getTimezoneOffset(); // visitor minutes east of UTC
    var diff=(360-vo)/60; // hours Dhaka is ahead of the visitor
    var now=new Date();
    var vHour=now.getHours()+now.getMinutes()/60;
    if(chart){
      var rows=[['Dip',9-diff,18-diff],['You',9,18]];
      var html='';
      rows.forEach(function(r){
        html+='<div class="tc-row"><span class="tc-label">'+r[0]+'</span><div class="tc-track">';
        bandSegs(r[1],r[2]).forEach(function(b){
          html+='<span class="tc-band" style="left:'+b.l.toFixed(2)+'%;width:'+b.w.toFixed(2)+'%"></span>';
        });
        html+='<span class="tc-now" style="left:'+(vHour/24*100).toFixed(2)+'%"></span></div></div>';
      });
      html+='<div class="tc-axis"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span></div>';
      chart.innerHTML=html;
    }
    if(over){
      var va=(vo-360)/60; // hours the visitor is ahead of Dhaka
      var rel=va===0?'Same time as Dhaka':(va>0?"You're "+fmtDiffH(va)+' ahead':"You're "+fmtDiffH(va)+' behind');
      // overlap of 9 AM-6 PM working hours in both zones, in UTC minutes
      var dS=180, dE=720, vS=540-vo, vE=1080-vo, best=null;
      [-1440,0,1440].forEach(function(shift){
        var s=Math.max(dS,vS+shift), e=Math.min(dE,vE+shift);
        if(e>s&&(!best||e-s>best.e-best.s))best={s:s,e:e};
      });
      var ov='No overlap in working hours';
      if(best){
        ov='overlap '+fmtHour((best.s+vo)/60)+'\u2013'+fmtHour((best.e+vo)/60);
      }
      over.textContent=rel+' \u00b7 '+ov;
    }
  }
  var timeBtn=document.querySelector('[data-time-toggle]');
  var timePop=document.querySelector('[data-time-pop]');
  if(timeBtn&&timePop){
    timeBtn.addEventListener('click',function(e){
      e.stopPropagation();
      var willOpen=timePop.hidden;
      if(willOpen){renderTimePop();tick();}
      timePop.hidden=!willOpen;
      timeBtn.setAttribute('aria-expanded',willOpen?'true':'false');
    });
    document.addEventListener('click',function(e){
      if(!timePop.hidden&&!timePop.contains(e.target)&&e.target!==timeBtn){
        timePop.hidden=true;timeBtn.setAttribute('aria-expanded','false');}
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&!timePop.hidden){timePop.hidden=true;timeBtn.setAttribute('aria-expanded','false');}
    });
  }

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
    // drag / swipe with snap (like Personia's carousel)
    var startX=null,startT=0,moved=0,dragging=false,captured=false;
    function curX(){var m=/translateX\((-?\d+(?:\.\d+)?)px\)/.exec(track.style.transform||'');return m?Number(m[1]):0;}
    track.addEventListener('pointerdown',function(e){dragging=true;moved=0;captured=false;startX=e.clientX;startT=curX();track.style.transition='none';});
    track.addEventListener('pointermove',function(e){if(!dragging||startX===null)return;var dx=e.clientX-startX;moved=Math.max(moved,Math.abs(dx));if(moved>4&&!captured){captured=true;try{track.setPointerCapture(e.pointerId);}catch(err){}}track.style.transform='translateX('+(startT+dx)+'px)';});
    function endDrag(){if(!dragging)return;dragging=false;captured=false;track.style.transition='';go(Math.round(-curX()/step()));}
    track.addEventListener('pointerup',endDrag);
    track.addEventListener('pointercancel',function(){dragging=false;captured=false;track.style.transition='';go(idx);});
    track.addEventListener('click',function(e){if(moved>8){e.preventDefault();e.stopPropagation();}},true);
    track.addEventListener('dragstart',function(e){e.preventDefault();});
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

  // FAQ accordion (first answer open by default; one open at a time)
  document.querySelectorAll('.faq-item').forEach(function(item){
    var q=item.querySelector('.faq-q'), a=item.querySelector('.faq-a');
    if(item.classList.contains('open')&&a){a.style.maxHeight=a.scrollHeight+'px';}
    q.addEventListener('click',function(){
      var was=item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(o){
        o.classList.remove('open');o.querySelector('.faq-a').style.maxHeight='0';});
      if(!was){item.classList.add('open');a.style.maxHeight=a.scrollHeight+'px';}
    });
  });
  window.addEventListener('resize',function(){
    document.querySelectorAll('.faq-item.open .faq-a').forEach(function(a){a.style.maxHeight=a.scrollHeight+'px';});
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
      var body=encodeURIComponent('Name: '+g('name')+'\nEmail: '+g('email')+'\nProject type: '+g('type')+'\nBudget: '+g('budget')+'\n\n'+g('details'));
      window.location.href='mailto:dipdey155@gmail.com?subject='+subject+'&body='+body;
      closeModal();
    });
  }
})();
