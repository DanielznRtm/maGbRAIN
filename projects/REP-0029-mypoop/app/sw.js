// Funciona sem internet: busca a versão nova e, se a rede falhar, usa a cópia guardada.
// Diário e fotos não passam por aqui; ficam no IndexedDB.
const CACHE = 'mypoop-v1';
const ARQUIVOS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/core.js', 'js/dados.js', 'js/desenho.js', 'js/foto.js', 'icones/icone.svg', 'icones/icone-192.png', 'icones/icone-512.png'];

self.addEventListener('install', ev => { self.skipWaiting(); ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS))); });
self.addEventListener('activate', ev => ev.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('mypoop-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || !ev.request.url.startsWith(self.registration.scope)) return;
  ev.respondWith(fetch(ev.request).then(async resposta => {
    if (resposta.ok) await (await caches.open(CACHE)).put(ev.request, resposta.clone());
    return resposta;
  }).catch(async () => (await (await caches.open(CACHE)).match(ev.request, { ignoreSearch: true })) ?? Response.error()));
});
