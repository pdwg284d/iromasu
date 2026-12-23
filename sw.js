// 一度開けば電波がなくても遊べるようにする
const V='iromasu-43842d84c9',FILES=["./","index.html","css/app.css","js/themes.js","js/store.js","js/game.js","data/p5.json","data/p10.json","data/p15.json","data/p20.json","icons/heart-sakura.png","icons/heart-sakura.webmanifest"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('iromasu-')&&x!==V&&x!=='iromasu-fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(async r=>{if(r)return r;const n=await fetch(e.request);if(n.ok&&u.pathname.includes('/icons/'))(await caches.open(V)).put(e.request,n.clone());return n}));
 else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open('iromasu-fonts').then(async c=>{const r=await c.match(e.request);if(r)return r;const n=await fetch(e.request);if(n.ok)c.put(e.request,n.clone());return n}))});
