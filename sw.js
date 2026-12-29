const V='dpd-gen-v4',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='dpd-share').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// „Udostępnij” z innej aplikacji (PDF / .docx) → zapis w pamięci podręcznej i otwarcie generatora
async function share(req){try{const fd=await req.formData();const c=await caches.open('dpd-share');let i=0;
 for(const f of fd.getAll('files')){if(!f||!f.name)continue;await c.put('./__share/'+Date.now()+'-'+(i++),new Response(f,{headers:{'Content-Type':f.type||'application/octet-stream','X-Name':encodeURIComponent(f.name)}}))}}catch(e){}
 return Response.redirect('./index.html?share=1',303)}
// pliki generatora: najpierw sieć (świeża wersja), gdy brak internetu – kopia z pamięci; zapytania do rejestrów i map nie są przechwytywane
self.addEventListener('fetch',e=>{const r=e.request;const u=new URL(r.url);
 if(r.method==='POST'&&u.origin===location.origin&&/share-target/.test(u.pathname)){e.respondWith(share(r));return}
 if(r.method!=='GET'||u.origin!==location.origin)return;
 // cache:'no-cache' – przeglądarka zawsze pyta serwer, czy plik się zmienił (bez tego GitHub Pages przez 10 min podaje starą kopię)
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
