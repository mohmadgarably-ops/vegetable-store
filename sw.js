/* سوق الخضار - Service Worker: يجلب النسخة الأحدث دائماً من الإنترنت، ولا يحتفظ بنسخة قديمة */
const V='souq-v5';
self.addEventListener('install',()=>{self.skipWaiting()});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET') return;
  const same=new URL(r.url).origin===location.origin;
  e.respondWith(
    fetch(r,same?{cache:'no-cache'}:undefined).then(res=>{
      if(res&&res.ok&&same){const c=res.clone(); caches.open(V).then(ca=>ca.put(r,c)).catch(()=>{})}
      return res;
    }).catch(()=>caches.match(r).then(m=>m||caches.match('index.html')))
  );
});
