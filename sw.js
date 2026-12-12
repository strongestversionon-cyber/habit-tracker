const C='hb-v1';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='hb-state').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
    return res}).catch(()=>caches.match('index.html'))))});
async function remind(){
  const c=await caches.open('hb-state'),u=new URL('state.json',self.registration.scope).href,m=await c.match(u);if(!m)return;
  const s=await m.json();if(!s.on)return;
  const n=new Date(),p=x=>String(x).padStart(2,'0'),t=n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate()),hm=p(n.getHours())+':'+p(n.getMinutes());
  if(hm<s.time||s.doneDate===t||s.last===t)return;
  s.last=t;await c.put(u,new Response(JSON.stringify(s)));
  await self.registration.showNotification('Habit check-in',{body:'Time to finish your habits for today.',icon:'icon-192.png',badge:'icon-192.png',tag:'daily'})}
self.addEventListener('periodicsync',e=>{if(e.tag==='daily-reminder')e.waitUntil(remind())});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():clients.openWindow('./index.html')))});
