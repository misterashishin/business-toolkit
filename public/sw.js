/* Replaced with build-specific assets by scripts/build-sw.mjs. */
const ROOT = './';
const PREFIX = 'business-tools-scope-placeholder-';
const CACHE = 'business-tools-cache-placeholder';
const SHELL = [];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(ROOT))return;
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match(ROOT)));return}
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});
