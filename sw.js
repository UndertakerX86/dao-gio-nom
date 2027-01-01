// Đổi VERSION mỗi lần sửa game để máy người chơi tải bản mới (tiến trình không bị ảnh hưởng).
const VERSION = 'gio-nom-40';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'vendor/three.min.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/do.webp', ...['vietnamese', 'latin-ext', 'latin'].map((n) => `vendor/baloo-2-${n}-wght-normal.woff2`),
  ...['main', 'game', 'island', 'data', 'audio', 'view', 'models', 'wear', 'talk', 'music', 'net', 'pace', 'finds', 'cloud', 'config', 'icons', 'season', 'goods', 'yard', 'fest', 'thu', 'truyen', 'nep', 'tranh', 'suutam', 'khach', 'nguoi', 'luoi', 'convat'].map((n) => `js/${n}.js`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('gio-nom-') && k !== VERSION).map((k) => caches.delete(k))))));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && !navigator.onLine && (await c.match('index.html'))) || fetch(e.request)));
});
