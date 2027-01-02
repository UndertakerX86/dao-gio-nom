// Đổi VERSION mỗi lần sửa game để máy người chơi tải bản mới (tiến trình không bị ảnh hưởng).
const VERSION = 'gio-nom-42';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'manifest-en.webmanifest', 'vendor/three.min.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/do.webp', ...['vietnamese', 'latin-ext', 'latin'].map((n) => `vendor/baloo-2-${n}-wght-normal.woff2`),
  ...['main', 'tieng', 'en', 'game', 'island', 'data', 'audio', 'view', 'models', 'wear', 'talk', 'music', 'net', 'pace', 'finds', 'cloud', 'config', 'icons', 'season', 'yard', 'fest', 'thu', 'truyen', 'nep', 'tranh', 'suutam', 'khach', 'nguoi', 'luoi', 'mon', 'convat'].map((n) => `js/${n}.js`)];
// Gói tiếng Anh chỉ tải về khi người chơi chọn tiếng Anh; bản mới chỉ tải lại nếu máy đã có sẵn.
const OPTIONAL = ['js/en.js', 'manifest-en.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then(async (c) => {
  const files = await caches.match(OPTIONAL[0]) ? FILES : FILES.filter((f) => !OPTIONAL.includes(f));
  await c.addAll(files.map((f) => new Request(f, { cache: 'reload' })));
}).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('gio-nom-') && k !== VERSION).map((k) => caches.delete(k))))));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && !navigator.onLine && (await c.match('index.html'))) || fetch(e.request).then(async (r) => {
    if (r.ok && OPTIONAL.some((f) => new URL(f, self.registration.scope).href === e.request.url)) await c.put(e.request, r.clone()).catch(() => {});
    return r;
  })));
});
