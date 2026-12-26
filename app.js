const $ = s => document.querySelector(s);
const projects = [
 ['Agriconnect','Aku menggabungkan data sensor dan AI untuk membantu petani tebu memantau kondisi kebun dan meningkatkan produktivitas.','AI + IoT'],
 ['Eco Gebutas','Aku merancang genteng dari limbah tebu dan sistem IoT untuk memantau kondisi genteng tersebut.','Green technology'],
 ['Web API','Aku membuat API internal yang menghubungkan data dan mengotomatiskan alur kerja perusahaan. Efisiensi proses operasional meningkat hingga 30%.','Backend'],
 ['Cyber Lab','Aku merancang situs simulasi pengujian keamanan untuk membantu peserta pelatihan mengenali risiko pada aplikasi web.','Cyber security'],
 ['Robot Line Follower','Bersama Robotic Community School, aku memprogram robot berbasis Arduino agar dapat mengikuti garis secara otomatis.','Robotics'],
 ['Blog Teknologi','Aku membangun dan mengelola blog pribadi untuk membagikan catatan belajar teknologi sekaligus mendokumentasikan pekerjaanku.','Web development']
].map(([title,desc,label])=>({title,desc,label}));
projects[0].repo='agriconnect';
projects.splice(1,0,
 {title:'DrainWatch',desc:'Ruang kerja riset untuk memantau kondisi drainase di Bojongsoang dan Bandung Raya.',label:'Observatorium drainase',repo:'DrainWatch'},
 {title:'ClickGuard',desc:'Asesmen pengenalan phishing dengan dasbor hasil untuk riset Teori Peluang di Universitas Telkom.',label:'Cyber security',repo:'ClickGuard'},
 {title:'ECOBAT',desc:'Sistem manajemen baterai kendaraan listrik dengan pemantauan berbasis AI.',label:'Smart AI BMS',repo:'Ecobat'},
 {title:'NusaPond',desc:'Simulasi digital twin untuk mengamati kondisi kolam dan menguji skenario akuakultur.',label:'Digital twin',repo:'NusaPond'}
);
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
const awards = [
 ['Juara 2 LKCT','Electrical and Computer Competition 2026 · Universitas Udayana'],
 ['Juara 1 Mini Hackathon','Exploration Batch 3 · Garuda Spark dan Jagoan Hosting'],
 ['Juara 2 Supernature XII','Tim SpeedWin · Desember 2025'],
 ['Gold Award','Hong Kong International Computational Olympiad · 2024'],
 ['Juara 1 Jaringan Komputer','Teknokrat Computer Competition · 2023'],
 ['Juara 1 Capture the Flag','HOLOGY 7.0 · 2024'],
 ['Juara 1 Artificial Intelligence','LKS SMK Provinsi Jawa Timur · 2023'],
 ['Juara 1 ELMA','Universitas Islam Malang · 2023'],
 ['Juara 1 Robot Underwater Senior','Wonderful Indonesia Robot Challenge · 2024'],
 ['Juara 2 Agribisnis','Festival Inovasi dan Kewirausahaan Siswa Nasional · 2024'],
 ['Juara 2 NAITC','National Airlangga Innovation Technology Competition · 2024'],
 ['Juara 2 Line Follower Analog','Kejuaraan Robotika Nasional · 2024'],
 ['Juara 2 Cyber Security','LKS SMK Provinsi Jawa Timur · 2024']
].map(([title,desc],i)=>({title,desc,label:'Award',file:'award'+i}));
const groups={Projects:projects,Certificates:certificates,Awards:awards};
const palette=['#06ac88','#3398ef','#8158ff','#d05945','#eb9f26','#078cc2'];
const symbols=[
 '<path d="M32 56V33Q4 36 6 8Q34 7 32 33Q32 11 58 13Q60 38 32 36M18 20L32 34L47 24M16 55H48"/>',
 '<path d="M5 31L32 8L59 31M12 26V54H52V26M23 47Q15 30 43 28Q44 51 23 47L35 37"/>',
 '<path d="M19 16L4 32L19 48M45 16L60 32L45 48M38 9L26 55"/>',
 '<path d="M32 4L55 13V27Q55 48 32 60Q9 48 9 27V13ZM21 32L29 40L43 24"/>',
 '<rect x="8" y="17" width="48" height="37" rx="10"/><path d="M32 17V6M22 30V34M42 30V34M26 44H38M3 30V40M61 30V40"/>',
 '<rect x="5" y="9" width="54" height="46" rx="5"/><path d="M5 21H59M15 32H26V44H15ZM34 32H49M34 42H45"/>'
];
let group='Projects',start=0;
const modal=$('dialog');
function artwork(item,i){
 if(item.file?.startsWith('cert'))return '<div class="art certification" style="--accent:'+palette[i%6]+'"><em>'+item.desc.split(' · ')[0]+'</em>'+item.title+'</div>';
 if(item.repo)return '<img class="repo" alt="'+item.title+' · '+item.label+'" src="https://opengraph.githubassets.com/portfolio/amandapuja/'+item.repo+'">';
 if(!item.file)return '<div class="art project" style="--accent:'+palette[i%6]+'"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">'+symbols[i%6]+'</svg><em>'+item.label+'</em></div>';
 return '<div class="art" style="--accent:'+palette[i%6]+'"><em>'+item.label+'</em>'+item.title+'</div>';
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
 track.style.setProperty('--from',step<0?'-150px':'150px');
 track.replaceChildren();
 for(let offset=-1;offset<(mobile?2:3);offset++){
  const i=(start+offset+n)%n, item=items[i];
  const card=document.createElement('button');
  card.className='card';
  if(offset<0||offset>(mobile?0:1))card.tabIndex=-1;
  card.innerHTML=artwork(item,i)+'<h3>'+item.title+'</h3><p>'+item.desc+'</p><strong>'+(item.file?.startsWith('cert')?'Lihat sertifikat':'View Details')+' ↗</strong>';
  card.onclick=()=>openDetail((item.file?.startsWith('cert') && navigator.pdfViewerEnabled && !mobile?'<object type="application/pdf" data="sertifikasi.pdf#page='+(Number(item.file.slice(4))+1)+'&view=Fit&toolbar=0" aria-label="Pratinjau sertifikat"></object>':artwork(item,i))+'<h3>'+item.title+'</h3><p>'+item.desc+'</p>'+(item.repo?'<a href="https://github.com/amandapuja/'+item.repo+'" target="_blank" rel="noopener">Lihat proyek di GitHub ↗</a>':'')+(item.file?.startsWith('cert')?'<a href="sertifikasi.pdf#page='+(Number(item.file.slice(4))+1)+'" target="_blank" rel="noopener">Lihat sertifikat asli ↗</a>':'')+(item.code?'<a href="https://www.dicoding.com/certificates/'+item.code+'" target="_blank" rel="noopener">Verifikasi di Dicoding ↗</a>':''));
  track.append(card);
 }
 $('#count').textContent=(start+1)+' / '+n;
 for(const tab of $('#tabs').children) tab.setAttribute('aria-pressed',tab.textContent===group);
}
for(const [name,items] of Object.entries(groups)){
 for(const target of ['#tabs','.folders']){
  const b=document.createElement('button');
  b.innerHTML=name+(target==='.folders'?'<b>'+items.length+'</b>':'');
  b.onclick=()=>{group=name;start=0;render();if(target==='.folders')location.hash='portfolio'};
  $(target).append(b);
 }
}
$('#prev').onclick=()=>render(-1);
$('#next').onclick=()=>render(1);
matchMedia('(max-width:760px)').onchange=()=>render();
let x;
$('#track').addEventListener('touchstart',e=>x=e.touches[0].clientX,{passive:true});
$('#track').addEventListener('touchend',e=>{
 const dx=x-e.changedTouches[0].clientX;
 if(Math.abs(dx)>50)render(Math.sign(dx));
});
render();
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('#cv').onclick=()=>{
 openDetail('<h3>Amanda Puja Nur Aini</h3>azxmand1506@gmail.com · linkedin.com/in/amanda-puja<p>Mahasiswa Teknologi Informasi dengan pengalaman administrasi server Linux, pengembangan API dan keamanan jaringan.</p>'+$('.history').innerHTML.replaceAll('reveal','')+'<h3>Skills</h3>Linux, MikroTik, Nginx, Apache, Flask, Python, Laravel, JavaScript, Flutter, Wireshark, Arduino<h3>Selected Awards</h3>'+[1,5,8,12].map(i=>awards[i].title+' · '+awards[i].desc).join('<br>')+'<br><button>Cetak / Simpan PDF</button>');
 $('#detail button').onclick=()=>window.print();
};
$('form').onsubmit=e=>{
 e.preventDefault();
 const data=new FormData(e.target);
 location.href='mailto:azxmand1506@gmail.com?subject='+encodeURIComponent('Portofolio — '+data.get('sender'))+'&body='+encodeURIComponent(data.get('message'));
};
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  document.querySelectorAll('nav a:not(.brand)').forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id));
 }
},{rootMargin:'-42% 0px -42%'});
document.querySelectorAll('main> *').forEach(el=>observer.observe(el));
for(let i=0;i<38;i++){
 const dot=document.createElement('i');
 dot.style.cssText='left:'+Math.random()*100+'%;top:'+(35+Math.random()*65)+'%;animation-delay:-'+Math.random()*10+'s';
 $('header').append(dot);
}
document.addEventListener('error',e=>{
 if(e.target.matches?.('img.repo')){
  const item=projects.find(p=>p.repo&&e.target.src.endsWith('/'+p.repo));
  if(item)e.target.outerHTML=artwork({...item,repo:null},projects.indexOf(item));
 }
},true);
const skills=['Linux','MikroTik','Python','Flask','IoT','Arduino','Laravel','Flutter','Wireshark'];
$('.ribbon').innerHTML=('<div>'+skills.map(s=>s+'<b>✦</b>').join('')+'</div>').repeat(2);
const reveal=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  e.target.classList.add('reveal');
  reveal.unobserve(e.target);
 }
},{threshold:.12});
document.querySelectorAll('h2,.bio>div,article,.folders,form').forEach(el=>reveal.observe(el));
const hero=$('header'), roles=['Information Technology Student','Cyber Security Enthusiast','Linux System Administrator','Computer & Network Engineer'];
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches,role=0;
function syncMotion(){
 document.body.classList.toggle('paused',paused);
 const b=$('.pause');
 b.textContent=paused?'▶':'Ⅱ';
 b.title=paused?'Putar animasi':'Jeda animasi';
 b.setAttribute('aria-label',b.title);
}
syncMotion();
$('.pause').onclick=()=>{paused=!paused;syncMotion()};
setInterval(()=>{
 if(paused||document.hidden||modal.open)return;
 if(scrollY<hero.offsetHeight){
  const title=$('#role');
  title.textContent=roles[++role%roles.length];
  title.getAnimations().forEach(a=>{a.cancel();a.play()});
 }
},3100);
const gallery=$('.slider');
setInterval(()=>{
 const r=gallery.getBoundingClientRect();
 if(!paused&&!document.hidden&&!modal.open&&r.top>0&&r.bottom<innerHeight&&!gallery.matches(':hover,:focus-within')&&!$('#tabs').matches(':focus-within'))render(1);
},5500);
hero.addEventListener('pointermove',e=>{
 if(paused)return;
 hero.style.setProperty('--dx',(0.5-e.clientX/innerWidth)*34+'px');
 hero.style.setProperty('--dy',(0.5-e.clientY/innerHeight)*24+'px');
});
addEventListener('scroll',()=>{
 if(paused)return;
 hero.style.setProperty('--drift',Math.min(scrollY*.23,180)+'px');
 $('#portfolio').style.setProperty('--offset',Math.round(scrollY*.16)+'px');
},{passive:true});
