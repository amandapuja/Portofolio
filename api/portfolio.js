// Vercel Node function. Only the comment feed is readable.
const endpoint=process.env.PORTFOLIO_SCRIPT_URL||'https://script.google.com/macros/s/AKfycby1Sc4fC4ZcciGmog3f74JocW0E1lvwD5J9sFlNCjZsr6gngPCWDVhjplOIzzt-SXSP/exec';
const limits=new Map();
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 const post=req.method==='POST';
 if(!post&&req.method!=='GET')return res.status(405).end();
 const url=new URL(endpoint);
 const options={signal:AbortSignal.timeout(20000)};
 if(post){
  if(req.headers.origin!=='https://amandapuja.vercel.app'||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).end();
  const {type,name,message,email,photo,website}=req.body||{};
  if(website||!['comment','mail'].includes(type)||typeof name!=='string'||!name.trim()||typeof message!=='string'||!message.trim())return res.status(400).end();
  if(name.length>60||/[\r\n]/.test(name)||message.length>(type==='mail'?3000:700))return res.status(400).end();
  if(type==='mail'&&(typeof email!=='string'||email.length>180||!/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)))return res.status(400).end();
  if(type==='comment'&&photo&&(typeof photo!=='string'||photo.length>30000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo)))return res.status(400).end();
  const ip=type+':'+(req.headers['x-real-ip']||req.headers['x-forwarded-for']);
  if(limits.get(ip)>Date.now())return res.status(429).json({busy:true});
  if(limits.size>10000)limits.clear();
  limits.set(ip,Date.now()+5000);
  options.method='POST';
  options.body=JSON.stringify(type==='mail'?{type,name,email,message}:{type,name,message,photo});
  if(options.body.length>40000)return res.status(413).end();
 }else url.searchParams.set('offset',String(Math.max(0,parseInt(req.query.offset,10)||0)));
 try{
  const result=await fetch(url,options);
  if(result.url && new URL(result.url).hostname==='accounts.google.com')return res.status(503).json({error:'deployment_access'});
  const data=await result.json();
  if(!result.ok||!data.ok)return res.status(data.busy?429:400).json({busy:!!data.busy});
  if(post)return res.json({ok:true,savedOnly:!!data.savedOnly});
  return res.json({ok:true,total:data.total,list:data.list.map(({name,date,message,photo})=>({name,date,message,photo}))});
 }catch{return res.status(502).json({ok:false})}
};