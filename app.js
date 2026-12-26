const $ = s => document.querySelector(s);
const projects = [
 {
  "title": "DrainWatch",
  "desc": "Pantau kondisi saluran drainase, data sensor, dan risiko banjir melalui satu dasbor.",
  "url": "https://drainwatch-delta.vercel.app/",
  "image": "projects/drainwatch.webp",
  "page": 1
 },
 {
  "title": "NusaPond",
  "desc": "Pantau kualitas air kolam lewat sensor dan lihat model digital tambak secara langsung.",
  "url": "https://nusapond.vercel.app/",
  "image": "projects/nusapond.webp",
  "page": 2
 },
 {
  "title": "GeoNerva",
  "desc": "Jelajahi peta risiko bencana dan temukan rute evakuasi di sekitar lokasi.",
  "url": "https://geonerva.vercel.app/",
  "image": "projects/geonerva.webp",
  "page": 3
 },
 {
  "title": "Eco Gebutas",
  "desc": "Kenali proses pembuatan genteng ramah lingkungan dari limbah tebu.",
  "url": "https://eco-gebutas.vercel.app/",
  "image": "projects/eco-gebutas.webp",
  "page": 4
 },
 {
  "title": "AQUA-LOCK AI",
  "desc": "Lihat simulasi tiga dimensi sistem budidaya dan kondisi perairan.",
  "url": "https://aqualock-ai.vercel.app/",
  "image": "projects/aqualock.webp",
  "page": 5
 },
 {
  "title": "1 Rumah 1 Kompos",
  "desc": "Pelajari cara mengolah sampah organik rumah tangga menjadi kompos.",
  "url": "https://v0-proyek-sosial-website.vercel.app/",
  "image": "projects/kompos.webp",
  "page": 6
 },
 {
  "title": "ECOBAT",
  "desc": "Pantau kondisi baterai kendaraan listrik dengan sistem manajemen baterai berbasis AI.",
  "url": "https://ecobat-nine.vercel.app/",
  "image": "projects/ecobat.webp",
  "page": 7
 }
];
const certificates = [
 [26,'MikroTik Certified Network Associate','MikroTik · Mei 2025'],
 [24,'Google Network Security','Google · Coursera · Juli 2026'],
 [23,'Google Cybersecurity','Google · Coursera · Juli 2026'],
 [25,'Google AI','Google · Coursera · Juli 2026'],
 [0,'Belajar Fundamental Deep Learning','28 Juli 2026','RVZK0D8WOZD5'],
 [16,'Belajar Fundamental Generative AI','26 Juli 2026','4EXG1WKVQPRL'],
 [18,'Belajar Penerapan Machine Learning untuk Flutter','23 Juli 2026','0LZ0YW2RNX65'],
 [3,'Belajar Penerapan AI di Aplikasi Web','22 Juli 2026','07Z672W3JPQR'],
 [13,'Belajar Dasar Manajemen Proyek','20 Juli 2026','NVP7NM74VZR0'],
 [10,'Belajar Dasar Google Cloud','5 Juni 2026','1RXYWJW2QZVM'],
 [6,'Belajar Dasar Data Science','4 Juni 2026','L4PQ9J4OOPO1'],
 [20,'Memulai Pemrograman dengan Python','4 Juni 2026','07Z67E86JPQR']
].map(([id,title,date,code])=>({title,desc:code?'Dicoding Indonesia · '+date:date,label:'Certificate',code,file:'cert'+id}));
// Keep in the exact page order of the revised awards PDF.
const awards = [
 ['Juara 2 LKCT','Electrical and Computer Competition 2026 · Universitas Udayana'],
 ['Juara 1 Mini Hackathon','Exploration Batch 3 · Garuda Spark dan Jagoan Hosting'],
 ['Juara 2 Supernature XII','Tim SpeedWin · Desember 2025'],
 ['Juara 1 Jaringan Komputer','Teknokrat Computer Competition · 2023'],
 ['Juara 1 ELMA','Universitas Islam Malang · 2023'],
 ['Juara 1 Robot Underwater Senior','Wonderful Indonesia Robot Challenge · 2024'],
 ['Finalis FIKSI','Agribisnis, Agroteknologi dan Kemaritiman · 2024'],
 ['Juara 2 NAITC','National Airlangga Innovation Technology Competition · 2024'],
 ['Juara 2 Line Follower Analog','Kejuaraan Robotika Nasional · 2024'],
 ['Finalis Cyber Security','LKS SMK Provinsi Jawa Timur · 2024'],
 ['Juara 1 Lomba Paper','Navigation 2026 · Teknik Geomatika']
].map(([title,desc],i)=>({title,desc,label:'Award',file:'award'+i}));
certificates.sort((a,b)=>Number(!a.code)-Number(!b.code));
const groups={Projects:projects,Certificates:certificates,Awards:awards};
let group='Projects',start=0;
const modal=$('dialog');
// Reuse one PDF worker per document and limit the number of active canvases.
const documents=new Map();
function sourceFor(item){
 const file=item.file.startsWith('cert')?'sertifikasi.pdf':'prestasi.pdf?rev=cf6a7aa';
 const page=Number(item.file.match(/\d+/)[0])+1;
 return {file,page,href:file+'#page='+page};
}
async function preview(item,box){
 const {file,page}=sourceFor(item);
 try{
  if(!documents.has(file)){
   const job=import('./pdfjs/pdf.min.mjs').then(pdf=>{
    pdf.GlobalWorkerOptions.workerSrc=new URL('pdfjs/pdf.worker.min.mjs',document.baseURI).href;
    return pdf.getDocument({url:file,isEvalSupported:false,useSystemFonts:true}).promise;
   });
   documents.set(file,job);
   job.catch(()=>documents.delete(file));
  }
  const doc=await documents.get(file);
  if(!box.isConnected)return;
  const sheet=await doc.getPage(page);
  if(!box.isConnected)return;
  const size=sheet.getViewport({scale:1});
  const viewport=sheet.getViewport({scale:Math.min(1050/size.width,800/size.height)});
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(viewport.width);
  canvas.height=Math.ceil(viewport.height);
  const task=sheet.render({canvas,viewport});
  box.cancelPreview=()=>task.cancel();
  await task.promise;
  if(box.isConnected)box.replaceChildren(canvas);
  sheet.cleanup();
 }catch(error){
  if(box.isConnected)box.textContent='Buka PDF · Halaman '+page;
 }
}
function artwork(item,i){
 if(item.file)return '<span class="paper" aria-hidden="true">Memuat halaman '+sourceFor(item).page+'…</span>';
 return '<img class="project-source" src="'+item.image+'" alt="Pratinjau situs '+item.title+'">';
}
function openDetail(html){
 $('#detail').innerHTML=html;
 modal.showModal();
 modal.scrollTop=0;
}
function render(step=0){
 const items=groups[group], n=items.length;
 start=(start+step+n)%n;
 const mobile=matchMedia('(max-width:760px)').matches;
 const track=$('#track');
 $('#portfolio').classList.toggle('documents',group!=='Projects');
 track.style.setProperty('--from',step<0?'-150px':'150px');
 const keep=new Set();
 for(let offset=-1;offset<(mobile?2:3);offset++){
  const i=(start+offset+n)%n, item=items[i];
  const id=group+'-'+i;
  keep.add(id);
  const existing=track.querySelector('[data-key="'+id+'"]');
  if(existing){
   existing.style.order=offset;
   if(item.file)existing.tabIndex=offset<0||offset>(mobile?0:1)?-1:0;
   else existing.querySelectorAll('button,a').forEach(link=>link.tabIndex=offset<0||offset>(mobile?0:1)?-1:0);
   continue;
  }
  const card=document.createElement(item.file?'a':'article');
  card.dataset.key=id;
  card.style.order=offset;
  card.className='card';
  if(offset<0||offset>(mobile?0:1))card.tabIndex=-1;
  card.innerHTML=artwork(item,i)+'<h3>'+item.title+'</h3><p>'+item.desc+'</p><strong>'+(item.file?'View Certificate':'View Details')+' ↗</strong>';
  if(item.file){
   const {href,page}=sourceFor(item);
   card.href=href;
   card.rel="noopener";
   card.target="_blank";
   card.setAttribute('aria-label',item.title+' · '+item.desc+' · Buka PDF halaman '+page);
   preview(item,card.querySelector('.paper'));
  }else{
   card.classList.add('site-card');
   card.removeAttribute('tabindex');
   card.innerHTML='<button class="view-project" aria-label="Perbesar gambar '+item.title+'">'+artwork(item,i)+'</button><h3>'+item.title+'</h3><p>'+item.desc+'</p><a class="visit" href="'+item.url+'" target="_blank" rel="noopener">Kunjungi website ↗</a>';
   card.querySelector('button').onclick=()=>openDetail(artwork(item,i)+'<h3>'+item.title+'</h3><p>'+item.desc+'</p><a class="visit" href="'+item.url+'" target="_blank" rel="noopener">Kunjungi website ↗</a><a href="projects.pdf#page='+item.page+'" target="_blank" rel="noopener">Lihat halaman PDF ↗</a>');
  }
  if(!item.file)card.querySelectorAll('button,a').forEach(link=>link.tabIndex=offset<0||offset>(mobile?0:1)?-1:0);
  track.append(card);
 }
 for(const c of [...track.children])if(!keep.has(c.dataset.key)){c.remove();c.querySelector('.paper')?.cancelPreview?.()}
 if(step && !matchMedia('(prefers-reduced-motion:reduce)').matches)
  track.animate([{transform:'translateX('+step*110+'px)'},{transform:'translateX(0)'}],{duration:480,easing:'cubic-bezier(.22,.78,.18,1)'});
 const active=items[start];
 $('#count').textContent=(start+1)+' / '+n;
 const credit=$('#credit');
 credit.replaceChildren();
 if(active.code){
  const a=document.createElement('a');
  a.href='https://www.dicoding.com/certificates/'+active.code;
  a.target='_blank';a.rel='noopener';a.textContent='Verifikasi di Dicoding ↗';
  credit.append(a);
 }
 for(const tab of $('#tabs').children) tab.setAttribute('aria-pressed',tab.textContent===group);
}
for(const [name,items] of Object.entries(groups)){
 for(const target of ['#tabs','.folders']){
  const b=document.createElement('button');
  b.textContent=name;
  if(target==='#tabs')b.setAttribute('aria-label',name);
  if(target==='.folders'){
   const samples=name==='Projects'?[items[0],items[4],items[2]]:items.slice(0,3);
   b.innerHTML=samples.map((item,i)=>'<i aria-hidden="true" style="--n:'+(i-1)+'">'+artwork(item,i)+'</i>').join('')+'<strong><b>'+items.length+'</b>'+name+'</strong>';
   b.querySelectorAll('.paper').forEach((box,i)=>box.dataset.file=samples[i].file);
  }
  b.onclick=()=>{group=name;start=0;render();if(target==='.folders')location.hash='portfolio'};
  $(target).append(b);
 }
}
const loadNearby=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  loadNearby.unobserve(target);
  target.querySelectorAll('.paper[data-file]').forEach(box=>preview({file:box.dataset.file},box));
 }
},{rootMargin:'480px'});
loadNearby.observe($('.folders'));
$('.slider').addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 render(e.key==='ArrowLeft'?-1:1);
 const current=[...$('#track').children].find(card=>card.style.order==='0');
 (current?.querySelector('button')||current)?.focus({preventScroll:true});
});
$('#prev').onclick=()=>render(-1);
$('#next').onclick=()=>render(1);
matchMedia('(max-width:760px)').onchange=()=>render();
let gesture=null, suppressTapUntil=0;
const trackEl=$('#track');
trackEl.addEventListener('touchstart',e=>{
 const t=e.touches[0];
 gesture=e.touches.length===1?{x:t.clientX,y:t.clientY}:null;
 suppressTapUntil=0;
},{passive:true});
trackEl.addEventListener('touchcancel',()=>gesture=null);
trackEl.addEventListener('touchend',e=>{
 if(!gesture)return;
 const t=e.changedTouches[0];
 const dx=gesture.x-t.clientX,dy=gesture.y-t.clientY;
 gesture=null;
 if(Math.abs(dx)<45||Math.abs(dx)<1.3*Math.abs(dy))return;
 suppressTapUntil=performance.now()+400;
 render(Math.sign(dx));
},{passive:true});
trackEl.addEventListener('click',e=>{
 if(e.detail && performance.now()<suppressTapUntil){
  e.preventDefault();e.stopPropagation();
 }
},true);
render();
modal.onclose=()=>$('#detail').replaceChildren();
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('form').onsubmit=e=>{
 e.preventDefault();
 const data=new FormData(e.target);
 location.href='mailto:azxmand1506@gmail.com?subject='+encodeURIComponent('Portofolio — '+data.get('sender'))+'&body='+encodeURIComponent(data.get('message'));
};



for(let i=0;i<31;i++){
 const star=document.createElement('i');
 star.style.cssText='--x:'+Math.random()*100+'%;--y:'+Math.random()*38+'%;animation-delay:-'+Math.random()*6+'s';
 $('.summit').append(star);
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const appear=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  entry.target.classList.add('reveal');
  appear.unobserve(entry.target);
 }
},{threshold:.14});
document.querySelectorAll('h2,.hello,.summary,.history>div,form,#contact .bio>div').forEach(el=>appear.observe(el));
// Screen coordinates at the middle of the camera move, then entry and exit times.
const photos=[
 [projects[1],78,54,23,4,.01,.56],
 [projects[0],23,70,23,-5,.00,.63],
 [projects[2],50,26,21,7,.04,.69],
 [projects[3],26,36,19,9,.11,.76],
 [projects[4],60,77,19,-8,.12,.82],
 [projects[5],72,31,17,-5,.21,.90],
 [projects[6],43,55,17,5,.27,.99]
];
const collage=$('.collage'), depthLayer=$('.depth');
const tiles=photos.map(([source,x,y,w,r],i)=>{
 const tile=document.createElement('div');
 tile.className='photo';
 tile.style.setProperty('--w',w+'%');
 tile.style.zIndex=photos.length-i;
 if(typeof source==='string'){
  const img=new Image();img.loading='lazy';img.alt='';img.src=source;
  tile.append(img);
 }else{
  tile.innerHTML=artwork(source,0);
  if(source.file)tile.querySelector('.paper').dataset.file=source.file;
 }
 depthLayer.append(tile);
 return tile;
});
loadNearby.observe(collage);
const nav=$('nav'),sprite=$('.sprite'),links=[...nav.querySelectorAll('a')];
const sections=links.map(a=>$(a.hash));
function follow(a){sprite.style.transform='translateX('+(a.offsetLeft+(a.offsetWidth-sprite.offsetWidth)/2)+'px)'}
links.forEach(a=>a.onpointerenter=()=>follow(a));
nav.onpointerleave=()=>follow($('nav .active')||links[0]);
const clamp=v=>Math.min(1,Math.max(0,v));
function progress(el){return clamp(-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-innerHeight))}
const home=$('#home'),trees=$('.trees'),title=$('h1'),zoom=$('.zoom'),zoomText=$('.zoom b');
const timelines=[...document.querySelectorAll('.history>div')].map(el=>[...el.querySelectorAll('article')]);
function ease(t){const x=clamp(t);return x*x*(3-2*x)}
let frame;
function paint(){
 frame=0;
 const vh=innerHeight;
 let active=0;
 sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<vh*.48)active=i});
 const z=reduced.matches?0:progress(zoom);
 if(z>.45)active=Math.max(active,2);
 links.forEach((a,i)=>a.classList.toggle('active',i===active));
 if(!nav.matches(':hover')||!sprite.style.transform)follow(links[active]);
 nav.classList.toggle('light',z>.76||sections[2].getBoundingClientRect().top<vh*.15);
 const p=reduced.matches?0:progress(home);
 trees.style.transform='scale('+(1+p*2.1)+')';
 trees.style.opacity=1-clamp((p-.22)*3);
 title.style.opacity=clamp((p-.14)*3);
 title.style.transform='translateY('+(1-p)*18+'vh)';
 const blend=ease((z-.42)/.39);
 zoomText.style.transform='scale('+Math.pow(13,ease(z)) +')';
 zoomText.style.opacity=1-ease((z-.54)/.26);
 sections[2].style.setProperty('--gallery-enter',reduced.matches?1:ease((z-.75)/.19));
 const tone=Math.round(blend*1000)/1000;
 document.body.style.setProperty('--dawn',tone);
 for(const rows of timelines){
  const distances=rows.map(el=>Math.abs(el.getBoundingClientRect().top-vh*.42));
  const current=distances.indexOf(Math.min(...distances));
  rows.forEach((row,i)=>row.classList.toggle('current',i===current));
 }
 // A reversible perspective push. Near cards pass the camera first.
 const bounds=collage.getBoundingClientRect();
 const narrow=innerWidth<760;
 const travel=reduced.matches ? .43 : clamp((vh*.63-bounds.top)/(bounds.height-vh*.29));
 if(bounds.top<vh*1.15&&bounds.bottom>-vh*.15){
  tiles.forEach((tile,i)=>{
   const [,x,y,w,r,entry,exit]=photos[i];
   const enter=ease((travel-entry)/.14);
   const pass=clamp((travel-.43)/(exit-.43));
   const fade=ease((travel-exit+.105)/.105);
   const approach=clamp((travel-entry)/(.43-entry));
   const zoom=.42+.58*approach+1.18*pass*pass;
   const dx=(x-50)*(narrow?1.17:1);
   const dy=(y-50)*(narrow?1.4:1);
   const spread=.48+.52*approach+1.36*pass*pass;
   tile.style.transform='translate(-50%,-50%) translate('+dx*spread+'vw,'+dy*spread+'svh) scale('+zoom+') rotate('+r+'deg)';
   tile.style.opacity=enter*(1-fade);
  });
 }
 const contactTop=sections[3].getBoundingClientRect().top;
 const reveal=reduced.matches?1:ease((vh-contactTop)/(vh*.48));
 sections[3].style.setProperty('--entry',reveal);
}
function requestPaint(){if(!frame)frame=requestAnimationFrame(paint)}
addEventListener('scroll',requestPaint,{passive:true});
addEventListener('resize',requestPaint);
addEventListener('load',requestPaint);
paint();
