// Service worker do app Couple's Location.
// Guarda só a "casca" do app (página, ícones) para abrir rápido e poder instalar.
// Posições nunca são guardadas aqui: elas vão criptografadas pelo MQTT.
const CACHE = 'localizacao-casal-v14';
const ASSETS = ['./', './index.html', './manifest.webmanifest',
  './icons/icon.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  // Só intercepta arquivos do próprio app; mapa/MQTT/CDN vão direto à rede.
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request,{cache:'no-cache'})
      .then(resp => {
        const copy = resp.clone();
        caches.open(CACHE).then(c => c.put(event.request, copy));
        return resp;
      })
      .catch(() => caches.match(event.request)));
});
