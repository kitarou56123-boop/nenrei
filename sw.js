const C='nenrei-v16';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-192.png?v=5','icon-512.png?v=5'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const fromCache=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()));
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r&&(r.ok||r.type==='opaque')){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r});
  // 電波が弱いときは3秒待って保存してある方を出す
  const slow=new Promise(res=>setTimeout(res,3000)).then(()=>caches.match(e.request,{ignoreSearch:true}));
  e.respondWith(Promise.race([net.catch(fromCache),slow.then(r=>r||net.catch(fromCache))]));
});
