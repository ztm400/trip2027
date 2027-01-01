const V='london-825b4d97d8',FILES=["./", "index.html", "app.css", "app.js", "data.bin", "manifest.webmanifest", "icon.png", "alexandria-latin-600-normal.woff2", "alexandria-latin-400-normal.woff2", "lalezar-latin-400-normal.woff2", "alexandria-arabic-400-normal.woff2", "lalezar-arabic-400-normal.woff2", "alexandria-latin-800-normal.woff2", "alexandria-arabic-600-normal.woff2", "alexandria-arabic-800-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('london-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
