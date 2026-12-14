/* Futuristic hero background: drifting gold network that reacts to the pointer */
(function(){
  var heroes=document.querySelectorAll('.hero2,.page-head,.contact.page');
  if(!heroes.length)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  heroes.forEach(function(hero){
    var cv=document.createElement('canvas');
    cv.className='fx-canvas';cv.setAttribute('aria-hidden','true');
    hero.insertBefore(cv,hero.firstChild);
    var ctx=cv.getContext('2d');
    var W=0,H=0,dpr=1,pts=[],pulses=[],mx=-9999,my=-9999,run=false,raf=0,last=0;
    var LINK=150,GOLD='236,228,212';
    function size(){
      var r=hero.getBoundingClientRect();
      dpr=Math.min(window.devicePixelRatio||1,(hero.clientWidth<700?1.5:2));
      W=Math.max(1,r.width);H=Math.max(1,r.height);
      cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      LINK=W<700?125:170;
      var n=Math.round(Math.min(W<700?70:78,W*H/(W<700?10500:15000)));
      while(pts.length<n)pts.push(mk());
      pts.length=n;
      pts.forEach(function(p){if(p.x>W)p.x=Math.random()*W;if(p.y>H)p.y=Math.random()*H});
    }
    function mk(){
      var a=Math.random()*6.283,s=.32+Math.random()*.55;
      return{x:Math.random()*W,y:Math.random()*H,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:1.3+Math.random()*1.8};
    }
    function frame(t){
      raf=requestAnimationFrame(frame);
      var dt=Math.min(40,t-last||16);last=t;var k=dt/16;
      ctx.clearRect(0,0,W,H);
      /* faint scanning grid line */
      var gy=((t/9)%(H+120))-60;
      var g=ctx.createLinearGradient(0,gy-40,0,gy+40);
      g.addColorStop(0,'rgba('+GOLD+',0)');g.addColorStop(.5,'rgba('+GOLD+',.09)');g.addColorStop(1,'rgba('+GOLD+',0)');
      ctx.fillStyle=g;ctx.fillRect(0,gy-40,W,80);
      var i,j,p,q,dx,dy,d;
      for(i=0;i<pts.length;i++){
        p=pts[i];
        dx=p.x-mx;dy=p.y-my;d=dx*dx+dy*dy;
        if(d<22500&&d>1){d=Math.sqrt(d);p.x+=dx/d*(1-d/150)*2.2*k;p.y+=dy/d*(1-d/150)*2.2*k}
        p.x+=p.vx*k;p.y+=p.vy*k;
        if(p.x<-10)p.x=W+10;else if(p.x>W+10)p.x=-10;
        if(p.y<-10)p.y=H+10;else if(p.y>H+10)p.y=-10;
      }
      ctx.lineWidth=1.2;
      for(i=0;i<pts.length;i++){
        p=pts[i];
        for(j=i+1;j<pts.length;j++){
          q=pts[j];dx=p.x-q.x;dy=p.y-q.y;
          if(dx>LINK||dx<-LINK||dy>LINK||dy<-LINK)continue;
          d=Math.sqrt(dx*dx+dy*dy);
          if(d<LINK){
            ctx.strokeStyle='rgba('+GOLD+','+((1-d/LINK)*.5).toFixed(3)+')';
            ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
            if(!reduce&&pulses.length<10&&Math.random()<.0012)pulses.push({a:p,b:q,t:0});
          }
        }
      }
      for(i=0;i<pts.length;i++){
        p=pts[i];
        ctx.fillStyle='rgba('+GOLD+',.95)';
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();
      }
      /* light pulses travelling along links */
      for(i=pulses.length-1;i>=0;i--){
        var u=pulses[i];u.t+=.034*k;
        if(u.t>=1){pulses.splice(i,1);continue}
        var px=u.a.x+(u.b.x-u.a.x)*u.t,py=u.a.y+(u.b.y-u.a.y)*u.t;
        var rg=ctx.createRadialGradient(px,py,0,px,py,14);
        rg.addColorStop(0,'rgba(255,255,255,.9)');rg.addColorStop(1,'rgba('+GOLD+',0)');
        ctx.fillStyle=rg;ctx.beginPath();ctx.arc(px,py,14,0,6.283);ctx.fill();
      }
    }
    function start(){if(run||reduce)return;run=true;last=0;raf=requestAnimationFrame(frame)}
    function stop(){run=false;cancelAnimationFrame(raf)}
    size();
    if(reduce){ /* single still frame */
      frame(0);cancelAnimationFrame(raf);
    }
    var lw=0,lh=0,rt=0;
    function onResize(){var r=hero.getBoundingClientRect();if(Math.abs(r.width-lw)<1&&Math.abs(r.height-lh)<2)return;lw=r.width;lh=r.height;clearTimeout(rt);rt=setTimeout(function(){size();if(reduce){frame(0);cancelAnimationFrame(raf)}},120)}
    lw=hero.getBoundingClientRect().width;lh=hero.getBoundingClientRect().height;
    if('ResizeObserver' in window)new ResizeObserver(onResize).observe(hero);else window.addEventListener('resize',onResize);
    hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
    hero.addEventListener('pointerleave',function(){mx=my=-9999});
    hero.addEventListener('pointerup',function(){mx=my=-9999});
    hero.addEventListener('pointercancel',function(){mx=my=-9999});
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(en){en[0].isIntersecting&&!document.hidden?start():stop()},{threshold:0}).observe(hero);
    }else start();
    document.addEventListener('visibilitychange',function(){document.hidden?stop():start()});
  });
})();
