// Funciona sem internet: busca a versão nova e, se a rede falhar, usa a cópia guardada.
// Diário e fotos não passam por aqui; ficam no IndexedDB.
const CACHE = 'mypoop-v1';

self.addEventListener('install', ev => { self.skipWaiting(); ev.waitUntil(guardaTudo()); });
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || !ev.request.url.startsWith(self.registration.scope)) return;
  ev.respondWith(fetch(ev.request).then(async resposta => {
    if (resposta.ok) await (await caches.open(CACHE)).put(ev.request, resposta.clone());
    return resposta;
  }).catch(async () => (await (await caches.open(CACHE)).match(ev.request, { ignoreSearch: true })) ?? Response.error()));
});

/** Os nomes dos arquivos mudam a cada build; por isso a lista sai do próprio HTML. */
async function guardaTudo() {
  const cache = await caches.open(CACHE), pagina = await fetch('./'), html = await pagina.clone().text();
  await cache.put('./', pagina);
  await cache.addAll([...new Set(Array.from(html.matchAll(/(?:href|src)="(\/[^"]+)"/g), m => m[1]))]);
}
