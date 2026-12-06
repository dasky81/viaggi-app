import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
const url='https://fwyazmeygdbqejqkxdym.supabase.co';
const publicKey='sb_publishable_Qcf5fQ1txSRnA3wmWo-cpQ_lb7ONY7_';
const vapidPublicKey='BJiVHHIAhD9ULL245jGPSD1gaYW95Ja7dXez2IUTRbPquaFenYDOOjOPFzbgbBRNKuAHy-W8UZWOrLcbwGh5WX4';
function allowedEndpoint(value){try{const u=new URL(value);return u.protocol==='https:'&&u.port===''&&['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))||u.protocol==='https:'&&u.port===''&&u.hostname.endsWith('.notify.windows.com');}catch{return false;}}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Metodo non consentito.'});
 const token=String(req.headers.authorization||'').replace(/^Bearer /,'');if(!token)return res.status(401).json({error:'Accedi al profilo.'});
 if(req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return res.status(403).json({error:'Origine non consentita.'});}catch{return res.status(403).json({error:'Origine non valida.'});}}
 if(!process.env.VAPID_PRIVATE_KEY)return res.status(503).json({error:'Invio push non ancora configurato.'});
 const db=createClient(url,publicKey,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false}});
 const{data:{user},error:authError}=await db.auth.getUser(token);if(authError||!user)return res.status(401).json({error:'Sessione scaduta.'});
 const endpoint=req.body?.endpoint;if(typeof endpoint!=='string'||!allowedEndpoint(endpoint))return res.status(400).json({error:'Dispositivo non valido.'});
 const{data,error}=await db.from('travel_push_subscriptions').select('subscription').eq('user_id',user.id).eq('endpoint',endpoint).maybeSingle();if(error||!data)return res.status(404).json({error:'Attiva prima le notifiche su questo dispositivo.'});
 try{await webpush.sendNotification(data.subscription,JSON.stringify({title:'Viaggi.app è con te',body:'Le notifiche su questo dispositivo funzionano. Buon viaggio!',url:'/'}),{vapidDetails:{subject:'mailto:davide.sarrecchia@gmail.com',publicKey:vapidPublicKey,privateKey:process.env.VAPID_PRIVATE_KEY},TTL:60,timeout:10000});return res.status(200).json({sent:true});}catch(e){if(e.statusCode===410||e.statusCode===404)await db.from('travel_push_subscriptions').delete().eq('user_id',user.id).eq('endpoint',endpoint);return res.status(502).json({error:'Notifica non consegnata. Prova a riattivare le notifiche.'});}
}
