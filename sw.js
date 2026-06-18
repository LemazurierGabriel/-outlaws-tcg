/* OUTLAWS TCG — service worker */
const CACHE = "outlaws-v3";
const PHOTO_CACHE = "outlaws-photos-v1";
const ASSETS = ["./","./index.html","./styles.css","./data.js","./app.js","./cloud.js","./supabase-config.js",
  "./manifest.json","./assets/icons/icon.svg","./assets/icons/icon-192.png","./assets/icons/icon-512.png"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k!==CACHE && k!==PHOTO_CACHE).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});

self.addEventListener("fetch", e=>{
  const url=new URL(e.request.url);

  // Photos des cartes (Wikimedia) : cache-first — une fois vue, dispo hors-ligne
  if(url.hostname==="upload.wikimedia.org"){
    e.respondWith(
      caches.open(PHOTO_CACHE).then(async c=>{
        const hit=await c.match(e.request);
        if(hit) return hit;
        try{
          const res=await fetch(e.request);
          if(res && res.ok) c.put(e.request, res.clone());
          return res;
        }catch(err){ return hit || Response.error(); }
      })
    );
    return;
  }

  if(url.origin!==location.origin) return; // SDK Supabase, API… : réseau direct

  // Fichiers de l'app : network-first (toujours à jour), cache en secours hors-ligne
  e.respondWith(
    fetch(e.request)
      .then(res=>{ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); return res; })
      .catch(()=> caches.match(e.request))
  );
});
