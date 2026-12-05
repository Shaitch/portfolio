/* mobile menu */
(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('site-nav');if(!btn||!nav)return;
  function setMenu(open){
    nav.classList.toggle('open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    btn.setAttribute('aria-label',open?'Close menu':'Open menu');
  }
  btn.addEventListener('click',function(){setMenu(btn.getAttribute('aria-expanded')!=='true')});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  window.matchMedia('(min-width:641px)').addEventListener('change',function(m){if(m.matches)setMenu(false)});
})();

/* hero videos play only while visible, and not for reduced motion or data saver */
(function(){
  var vids=[].slice.call(document.querySelectorAll('.tile video'));
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sd=navigator.connection&&navigator.connection.saveData;
  if(rm||sd||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    var v=e.target;
    if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){})}else{v.pause()}
  })},{threshold:.25});
  vids.forEach(function(v){io.observe(v)});
})();

/* gallery: filters and viewer */
(function(){
  var items=[].slice.call(document.querySelectorAll('.work-item'));
  var dlg=document.getElementById('lb');
  if(!dlg||!items.length)return;
  var stage=dlg.querySelector('.lb-stage'),capT=dlg.querySelector('.lb-title'),capS=dlg.querySelector('.lb-tag'),capD=dlg.querySelector('.lb-desc');
  var cur=-1;
  function visible(){return items.filter(function(i){return !i.hidden})}
  function show(it){
    cur=visible().indexOf(it);
    stage.innerHTML='';
    var d=it.dataset,el;
    if(d.type==='video'){
      el=document.createElement('video');
      el.controls=true;el.autoplay=true;el.setAttribute('playsinline','');
      el.poster=d.poster;el.src=d.src;
    }else{
      el=document.createElement('img');el.src=d.src;el.alt=d.title;
    }
    stage.appendChild(el);
    capT.textContent=d.title;capS.textContent=d.tag;capD.textContent=d.desc||'';
  }
  function open(it){
    if(it.hidden){var a=document.querySelector('.filters [data-filter="all"]');if(a)a.click()}
    show(it);
    if(!dlg.open)dlg.showModal();
  }
  function step(n){var l=visible();if(!l.length)return;show(l[(cur+n+l.length)%l.length])}
  items.forEach(function(it){it.querySelector('.work-card').addEventListener('click',function(){open(it)})});
  [].slice.call(document.querySelectorAll('[data-open]')).forEach(function(b){
    b.addEventListener('click',function(){
      var t=items.filter(function(i){return i.dataset.id===b.dataset.open})[0];
      if(t)open(t);
    });
  });
  dlg.querySelector('.lb-close').addEventListener('click',function(){dlg.close()});
  dlg.querySelector('.lb-prev').addEventListener('click',function(){step(-1)});
  dlg.querySelector('.lb-next').addEventListener('click',function(){step(1)});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',function(){stage.innerHTML=''});
  dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
  var tabs=[].slice.call(document.querySelectorAll('.filters button'));
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-pressed',x===t?'true':'false')});
    var f=t.dataset.filter;
    items.forEach(function(i){i.hidden=!(f==='all'||i.dataset.type===f||i.dataset.cat===f)});var sc=document.getElementById('showcases');if(sc){sc.hidden=!sc.querySelector('.work-item:not([hidden])')}
  })});
})();

/* light reveal on scroll */
(function(){
  var els=[].slice.call(document.querySelectorAll('.card,.client,.case-body,.steps li,.proc>div,.hero-top,.hero-bottom,.work-item'));
  els.forEach(function(e){e.classList.add('reveal')});
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});
  els.forEach(function(e){io.observe(e)});
})();
