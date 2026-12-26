// The strap and card share one spring. Positions are CSS pixels.
(()=>{
 const card=document.querySelector('.badge'), mount=card.parentElement;
 const rope=mount.querySelector('svg'), strands=rope.querySelectorAll('path');
 let x=0,y=0,vx=0,vy=0,angle=0,spin=0,drag=null,raf=0,last=0;
 function draw(){
  const w=mount.clientWidth, top=card.offsetTop;
  const end=w/2+x, height=top+y+17;
  rope.setAttribute('viewBox','0 0 '+w+' '+top);
  const path='M '+(w/2)+' 0 C '+(w/2)+' '+top*.48+' '+(end-x*.24-vx*.022)+' '+(height*.72)+' '+end+' '+height;
  for(const s of strands)s.setAttribute('d',path);
  card.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg)';
 }
 function tick(t){
  const dt=Math.min(.032,(t-last)/1000||.016);last=t;
  if(!drag){
   vx+=(-90*x-9*vx)*dt;vy+=(-132*y-12*vy)*dt;
   x+=vx*dt;y+=vy*dt;
   spin+=(-88*angle-10*spin+vx*1.6)*dt;angle+=spin*dt;
  }
  draw();
  raf=!drag&&Math.abs(x)+Math.abs(y)+Math.abs(angle)+Math.abs(vx)+Math.abs(vy)+Math.abs(spin)>.25?requestAnimationFrame(tick):0;
 }
 function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  drag=null;
  if(reduced.matches){x=y=vx=vy=spin=angle=0;draw();return}
  last=performance.now();raf=requestAnimationFrame(tick);
 }
 card.onpointerdown=e=>{
  if(e.button!==0||drag)return;
  cancelAnimationFrame(raf);card.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX-x,y:e.clientY-y,t:e.timeStamp};vx=vy=spin=0;
 };
 card.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const bound=Math.min(innerWidth*.28,185),dt=Math.max(.016,(e.timeStamp-drag.t)/1000);
  const dx=bound*Math.tanh((e.clientX-drag.x)/bound);
  const dy=Math.max(-42,160*Math.tanh((e.clientY-drag.y)/160));
  vx=Math.max(-360,Math.min(360,(dx-x)/dt));vy=Math.max(-360,Math.min(360,(dy-y)/dt));
  x=dx;y=dy;drag.t=e.timeStamp;angle=-x*.095;draw();
 };
 card.onpointerup=card.onpointercancel=card.onlostpointercapture=release;
 card.onkeydown=e=>{
  if(e.key==='Enter'){openDetail('<img src="amanda.webp" alt="Amanda Puja Nur Aini">');return}
  if(e.key===' '||e.key.startsWith('Arrow')){
   e.preventDefault();if(drag)return;
   x=e.key==='ArrowLeft'?-50:e.key==='ArrowRight'?50:0;y=56;
   drag={id:-1};release({pointerId:-1});
  }
 };
 new ResizeObserver(draw).observe(mount);draw();
 document.querySelectorAll('.mark img').forEach(img=>{
  function fallback(){img.remove()}
  img.onerror=fallback;
  if(img.complete&&!img.naturalWidth)fallback();
 });
})();

// Draw drifting contour lines. The pointer displaces nearby line segments.
(()=>{
 const canvas=document.querySelector('#rings'),ctx=canvas.getContext('2d');
 let w,h,paths=[],px=-900,py=-900,tx=-900,ty=-900,anim=0;
 function resize(){
  const scale=Math.min(1.5,devicePixelRatio);
  w=innerWidth;h=innerHeight;canvas.width=w*scale;canvas.height=h*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  paths=[];
  const gap=w<700?255:380;
  for(let row=0;row<=Math.ceil(h/gap);row++){
   for(let col=-1;col<=Math.ceil(w/gap);col++){
    const a=col*gap+(row%2)*gap*.5+80,b=row*gap+40*Math.sin(col*4+row);
    for(let n=1;n<11;n++){
     const points=[];
     for(let k=0;k<96;k++){
      const t=k*Math.PI/48;
      const r=gap*(n+.3)*.043*(1+.12*Math.sin(3*t+row)+.08*Math.cos(5*t+col+n*.1));
      points.push([a+Math.cos(t)*r,b+Math.sin(t)*r*.96]);
     }
     paths.push(points);
    }
   }
  }
  schedule();
 }
 function draw(){
  anim=0;px+=(tx-px)*.16;py+=(ty-py)*.16;
  ctx.clearRect(0,0,w,h);ctx.lineWidth=.9;
  ctx.strokeStyle='rgba(130,151,172,.18)';ctx.beginPath();
  for(const points of paths){
   for(let i=0;i<points.length;i++){
    const [x,y]=points[i],dx=x-px,dy=y-py;
    const f=Math.max(0,1-(dx*dx+dy*dy)/49000)**3;
    const u=x+dx*f*.92,v=y+dy*f*.92;
    if(i)ctx.lineTo(u,v);else ctx.moveTo(u,v);
   }
   ctx.closePath();
  }
  ctx.stroke();
  if(Math.abs(tx-px)+Math.abs(ty-py)>.6)schedule();
 }
 function schedule(){if(!anim)anim=requestAnimationFrame(draw)}
 addEventListener('pointermove',e=>{
  if(reduced.matches)return;
  tx=e.clientX;ty=e.clientY;
  if(px<0){px=tx;py=ty}
  schedule();
 },{passive:true});
 addEventListener('resize',resize);resize();
})();