(()=>{
const q=s=>document.querySelector(s), entries=q('#entries'),more=q('#more'),file=q('.upload input');
let offset=0,request=0;
const api='/api/portfolio';
const email='azxmand1506@gmail.com';
const offline='Layanan belum terhubung. Coba lagi nanti.';
async function call(url,options){
 const response=await fetch(url,options);
 if(response.status===429)throw Error('Tunggu 20 detik sebelum mencoba lagi.');
 if(response.status===503)throw Error(offline);
 if(!response.ok)throw Error('Permintaan gagal. Periksa isian dan koneksi Anda.');
 return response.json();
}
function element(tag,value){
 const el=document.createElement(tag);el.textContent=value;return el;
}
async function read(reset=true){
 const id=++request;
 more.disabled=true;
 try{
  const data=await call(api+'?offset='+(reset?0:offset));
  if(id!==request)return;
  if(reset){entries.replaceChildren();offset=0;entries.scrollTop=0}
  q('#total').textContent='('+data.total+')';
  if(!data.total)entries.textContent='Belum ada komentar. Jadilah yang pertama!';
  for(const item of data.list){
   const row=document.createElement('div'),body=document.createElement('div');
   row.className='entry';
   let avatar=element('i',String(item.name).slice(0,1).toUpperCase());
   if(/^data:image\/jpeg;base64,/.test(item.photo)){
    avatar=new Image();avatar.alt='';avatar.src=item.photo;
   }
   const time=new Date(item.date);
   const minutes=Math.max(0,Math.floor((Date.now()-time)/60000));
   const stamp=minutes<1?'baru saja':minutes<60?minutes+' menit lalu':minutes<1440?Math.floor(minutes/60)+' jam lalu':time.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
   body.append(element('time',stamp),element('strong',item.name),element('p',item.message));
   row.append(avatar,body);entries.append(row);
  }
  offset+=data.list.length;more.hidden=offset>=data.total;more.textContent='Muat lainnya';
 }catch(error){
  if(id!==request)return;
  if(error.message===offline){
   entries.textContent='Komentar publik belum diaktifkan.';
   more.hidden=true;
   q('#commentForm button').disabled=true;
   q('#commentForm output').textContent='Komentar belum dibuka. Silakan hubungi saya melalui email.';
   q('#emailForm button').lastChild.textContent=' Buka aplikasi email';
   q('#emailForm').dataset.direct='yes';
   return;
  }
  if(reset)entries.textContent='Komentar belum bisa dimuat.';
  more.hidden=false;more.textContent='Coba lagi';
 }finally{if(id===request)more.disabled=false}
}
more.onclick=()=>read(more.textContent==='Coba lagi'||!offset);
new IntersectionObserver(([e],observer)=>{if(e.isIntersecting){observer.disconnect();read()}},{rootMargin:'500px'}).observe(entries);
file.onchange=()=>{q('.upload b').textContent=file.files[0]?.name||'Pilih foto profil'};
async function avatar(f){
 if(!f)return '';
 if(f.size>5242880||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('Pilih JPG, PNG atau WebP hingga 5 MB.');
 const bitmap=await createImageBitmap(f).catch(()=>{throw Error('Foto tidak dapat dibaca.')});
 const side=Math.min(bitmap.width,bitmap.height);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=112;
 canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,112,112);
 bitmap.close();return canvas.toDataURL('image/jpeg',.78);
}
for(const form of document.querySelectorAll('.connect form')){
 const mail=form.id==='emailForm',out=form.querySelector('output'),btn=form.querySelector('button');
 form.onsubmit=async e=>{
  e.preventDefault();if(btn.disabled)return;
  const data=new FormData(form);
  const name=data.get('name').trim(),message=data.get('message').trim();
  if(!name||!message){out.textContent='Lengkapi nama dan isi pesan.';return}
  if(mail&&form.dataset.direct){
   location.href='mailto:'+email+'?subject='+encodeURIComponent('Portofolio — '+name)+'&body='+encodeURIComponent(message+'\n\n'+name+' · '+data.get('email'));
   out.textContent='Lanjutkan pengiriman di aplikasi email Anda.';
   return;
  }
  btn.disabled=true;out.textContent='Mengirim…';
  try{
   const payload=mail?{type:'mail',name,message,email:data.get('email').trim()}:{type:'comment',name,message,photo:await avatar(file.files[0])};
   const result=await call(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   if(!result.ok)throw Error(offline);
   out.textContent=mail?(result.savedOnly?'Pesan tersimpan di dashboard Amanda. Notifikasi email belum terkirim.':'Pesan terkirim ke email Amanda.'):'Komentar kamu sudah tampil.';
   form.reset();if(!mail){file.onchange();await read()}
  }catch(err){
   out.textContent=err.message||offline;
   if(mail){
    const link=element('a','Buka aplikasi email ↗');
    link.href='mailto:'+email+'?subject='+encodeURIComponent('Portofolio — '+name)+'&body='+encodeURIComponent(message+'\n\n'+name+' · '+data.get('email'));
    out.append(link);
   }
  }finally{btn.disabled=false}
 };
}
})();