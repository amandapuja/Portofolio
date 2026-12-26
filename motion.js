// The strap and card share one spring. Positions are CSS pixels.
(()=>{
 const card=document.querySelector('.badge'), mount=card.parentElement;
 const rope=mount.querySelector('.strap'), strands=rope.querySelectorAll('path'), emblem=rope.querySelector('.emblem');
 let x=0,y=0,vx=0,vy=0,angle=0,spin=0,drag=null,raf=0,last=0;
 let visible=false,entered=false,back=false;
 const flip=mount.querySelector('.flip');
 function turn(){
  back=!back;
  card.classList.toggle('turned',back);
  card.querySelector('.front').inert=back;
  card.querySelector('.back').inert=!back;
  flip.querySelector('b').textContent=back?'Lihat profil':'Balik kartu';
  resetTilt();start();
 }
 function resetTilt(){card.querySelector('.tilt').removeAttribute('style')}
 function hover(e){
  if(e.target.closest('a'))return;
  if(back||reduced.matches||e.pointerType!=='mouse')return;
  const rect=card.getBoundingClientRect();
  const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height;
  card.querySelector('.tilt').style.cssText='--u:'+100*u+'%;--v:'+100*v+'%;--rx:'+(0.5-v)*24+'deg;--ry:'+(u-.5)*24+'deg;--dx:'+(u-.5)*16+'px;--dy:'+(v-.5)*16+'px';
 }
 flip.onclick=turn;
 card.onpointerleave=resetTilt;
 function start(){
  if(!raf&&visible&&!drag&&!reduced.matches){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function draw(){
  const w=mount.clientWidth, top=card.offsetTop;
  const rad=angle*Math.PI/180;
  const end=w/2+x+24*Math.sin(rad), height=top+y-24*Math.cos(rad);
  rope.setAttribute('viewBox','0 0 '+w+' '+top);
  const path='M '+(w/2)+' 0 C '+(w/2)+' '+top*.48+' '+(end-x*.24-vx*.022)+' '+(height*.72)+' '+end+' '+height;
  for(const s of strands)s.setAttribute('d',path);
  const line=strands[0], mid=line.getTotalLength()*.53;
  const a=line.getPointAtLength(mid), b=line.getPointAtLength(mid+1);
  emblem.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+(Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI-90)+')');
  card.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg)';
 }
 function tick(t){
  const dt=Math.min(.032,(t-last)/1000||.016);last=t;
  if(!drag){
   vx+=(-90*(x-(back||card.matches(":hover,:focus-within")?0:4*Math.sin(t*.0017)))-9*vx)*dt;vy+=(-132*y-12*vy)*dt;
   x+=vx*dt;y+=vy*dt;
   spin+=(-88*angle-10*spin+vx*1.6)*dt;angle+=spin*dt;
  }
  draw();
  raf=visible&&!drag&&!reduced.matches&&(!back||Math.abs(x)+Math.abs(y)+Math.abs(angle)+Math.abs(vx)+Math.abs(vy)+Math.abs(spin)>.25)?requestAnimationFrame(tick):0;
 }
 function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  const tap=!drag.moved&&e.type==="pointerup";drag=null;
  if(tap)turn();
  if(reduced.matches){x=y=vx=vy=spin=angle=0;draw();return}
  start();
 }
 card.onpointerdown=e=>{
  if(e.button!==0||drag||e.target.closest("a"))return;
  cancelAnimationFrame(raf);raf=0;resetTilt();card.setPointerCapture(e.pointerId);
  drag={sx:e.clientX,sy:e.clientY,id:e.pointerId,x:e.clientX-x,y:e.clientY-y,t:e.timeStamp};vx=vy=spin=0;
 };
 card.onpointermove=e=>{
  if(!drag)return hover(e);
  if(e.pointerId!==drag.id)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5)return;
  drag.moved=true;
  const bound=Math.min(innerWidth*.28,185),dt=Math.max(.016,(e.timeStamp-drag.t)/1000);
  const dx=bound*Math.tanh((e.clientX-drag.x)/bound);
  const dy=Math.max(-42,160*Math.tanh((e.clientY-drag.y)/160));
  vx=Math.max(-360,Math.min(360,(dx-x)/dt));vy=Math.max(-360,Math.min(360,(dy-y)/dt));
  x=dx;y=dy;drag.t=e.timeStamp;angle=-x*.095;draw();
 };
 card.onpointerup=card.onpointercancel=card.onlostpointercapture=release;
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible&&!entered&&!reduced.matches){entered=true;y=-82;x=-26;angle=9}
  start();
 }).observe(mount);
 new ResizeObserver(draw).observe(mount);draw();
 document.querySelectorAll('.mark img').forEach(img=>{
  function fallback(){img.remove()}
  img.onerror=fallback;
  if(img.complete&&!img.naturalWidth)fallback();
 });
})();

// Animated contour map. Sample a continuous height field and trace each level.
(()=>{
 const canvas=document.querySelector('#rings'),ctx=canvas.getContext('2d');
 const step=9, interval=.38;
 let cols,rows,field,px=-999,py=-999,tx=-999,ty=-999,raf=0,last=0,t=0;
 function resize(){
  const dpr=Math.min(1.6,devicePixelRatio);
  canvas.width=Math.ceil(innerWidth*dpr);canvas.height=Math.ceil(innerHeight*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  cols=Math.ceil(innerWidth/step)+1;rows=Math.ceil(innerHeight/step)+1;
  field=new Float32Array(cols*rows);
  last=0;schedule();
 }
 function sample(){
  const sin=Math.sin,cos=Math.cos,scale=innerWidth<700?1.28:1;
  for(let row=0;row<rows;row++){
   const v=row*step;
   for(let col=0;col<cols;col++){
    const u=col*step,dx=u-px,dy=v-py;
    const influence=Math.max(0,1-(dx*dx+dy*dy)/52000);
    const x=(u-dx*influence*influence*.47)*scale;
    const y=(v-dy*influence*influence*.47)*scale;
    const a=x*.014+.55*sin(y*.021+t*.7)+.24*cos((x+y)*.027+t);
    const b=y*.016+.49*sin(x*.018-t*.8)+.2*cos((y-x)*.034-t*.55);
    field[row*cols+col]=sin(a+t)*.84+cos(b-t*.63)*.78
      +.42*sin(a*1.6+b*.83+t*.6)+.29*cos(b*1.82-a*.62-t)
      +.12*sin(x*.042+y*.021+t*.73)*cos(y*.042-t);
   }
  }
 }
 function trace(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  ctx.lineWidth=.92;ctx.lineJoin='round';ctx.lineCap='round';
  const paths=[new Path2D(),new Path2D()];
  for(let row=0;row<rows-1;row++){
   for(let col=0;col<cols-1;col++){
    const i=row*cols+col,x=col*step,y=row*step;
    const a=field[i],b=field[i+1],c=field[i+1+cols],d=field[i+cols];
    const stop=Math.max(a,b,c,d);
    for(let n=Math.ceil(Math.min(a,b,c,d)/interval);n*interval<stop;n++){
     const level=n*interval, path=paths[n%4===0?1:0];
     let active=false;
     function hit(u,v){
      if(active)path.lineTo(u,v);else path.moveTo(u,v);
      active=!active;
     }
     if((a>level)!==(b>level))hit(x+step*(level-a)/(b-a),y);
     if((b>level)!==(c>level))hit(x+step,y+step*(level-b)/(c-b));
     if((c>level)!==(d>level))hit(x+step*(level-d)/(c-d),y+step);
     if((d>level)!==(a>level))hit(x,y+step*(level-a)/(d-a));
    }
   }
  }
  const light=document.querySelector('nav').classList.contains('light');
  ctx.strokeStyle=light?'rgba(47,57,65,.093)':'rgba(146,167,194,.105)';ctx.stroke(paths[0]);
  ctx.strokeStyle=light?'rgba(47,57,65,.17)':'rgba(146,167,194,.16)';ctx.stroke(paths[1]);
 }
 function tick(now){
  raf=0;
  if(document.hidden)return;
  if(!last||now-last>=32){
   const elapsed=last?Math.min(now-last,64):0;last=now;
   if(!reduced.matches)t+=elapsed*.00044;
   px+=(tx-px)*.24;py+=(ty-py)*.24;
   if(scrollY>innerHeight*.8||!elapsed){sample();trace()}
  }
  if(!reduced.matches)schedule();
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
 addEventListener('pointermove',e=>{
  if(reduced.matches)return;
  tx=e.clientX;ty=e.clientY;
  if(px<0){px=tx;py=ty}
 },{passive:true});
 addEventListener('resize',resize);
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',resize);
 resize();
})();
