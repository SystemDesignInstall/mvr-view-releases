'use strict';
// Exact static viewer files only. No project file can enter this cache.
const scope=new URL(self.registration.scope);
const prefix='mvrview-universal:'+scope.href+':';
const name=prefix+'35909b41069f9337a5c1b117';
const urls=['index.html','manifest.webmanifest','icon.svg'].map(x=>new URL(x,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload',credentials:'same-origin'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=e.request.url===scope.href?urls[0]:e.request.url;
 if(!urls.includes(url))return;
 e.respondWith((async()=>{
  const cache=await caches.open(name);
  return await cache.match(url)||await fetch(url,{cache:'no-store',credentials:'same-origin'});
 })());
});
self.addEventListener('message',e=>{
 if(e.data?.type!=='VW_OFFLINE_STATUS'||!e.ports[0])return;
 e.waitUntil((async()=>{
  const cache=await caches.open(name);
  const checks=await Promise.all(urls.map(url=>cache.match(url)));
  e.ports[0].postMessage({ready:checks.every(Boolean),build:name});
 })());
});
