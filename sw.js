/* Κρατάει όλη την εφαρμογή στη συσκευή, για να ανοίγει χωρίς ίντερνετ */
const V = 'tsoukali-10e88db6f3', CORE = ["./", "app.js", "apple-touch-icon.png", "data.js", "fonts/sofia-sans-extra-condensed-greek-800-normal.woff2", "fonts/sofia-sans-extra-condensed-greek-900-normal.woff2", "fonts/sofia-sans-extra-condensed-latin-800-normal.woff2", "fonts/sofia-sans-extra-condensed-latin-900-normal.woff2", "fonts/sofia-sans-greek-400-normal.woff2", "fonts/sofia-sans-greek-600-normal.woff2", "fonts/sofia-sans-greek-700-normal.woff2", "fonts/sofia-sans-greek-800-normal.woff2", "fonts/sofia-sans-latin-400-normal.woff2", "fonts/sofia-sans-latin-600-normal.woff2", "fonts/sofia-sans-latin-700-normal.woff2", "fonts/sofia-sans-latin-800-normal.woff2", "icon-192.png", "icon-512.png", "icon-maskable.png", "index.html", "manifest.webmanifest", "receipt.js", "recipes.js", "rooms.js"], OCR = ["ocr/ell.traineddata", "ocr/tesseract-core-simd-lstm.wasm.js", "ocr/tesseract.min.js", "ocr/worker.min.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tsoukali-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
  /* Τα μεγάλα αρχεία για την ανάγνωση απόδειξης κατεβαίνουν μετά, χωρίς να καθυστερούν το άνοιγμα */
  caches.open(V).then(c => c.addAll(OCR)).catch(() => {});
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch:true}) || (e.request.mode === 'navigate' ? await c.match('./') : null); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  }));
});
