// Klingensturm Service Worker
// Bei jedem Update VERSION hochzählen, dann laden Handys die neue Version.
const VERSION = 32;
const CORE = 'ks-core-v' + VERSION;
const MUSIK = 'ks-musik-v1'; // Musik bleibt über Updates gespeichert (nur ändern, wenn sich Musik ändert)
const CORE_FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './daten/grafik.js', './daten/sounds.js', './daten/bosse.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== CORE && k !== MUSIK).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

const isMusic = url => /\/(musik|boss%20musik)\//.test(url.pathname) && url.pathname.endsWith('.ogg');

// Audio fragt oft nur Teile an (Range). Wir holen die ganze Datei einmal, speichern sie
// und schneiden den gewünschten Teil aus dem Cache heraus.
async function rangeResponse(req, full) {
  const range = req.headers.get('range');
  if (!range) return full;
  const buf = await full.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const size = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : size - 1;
  if (!m[1] && m[2]) { start = size - parseInt(m[2], 10); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': full.headers.get('Content-Type') || 'audio/ogg',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

async function music(req) {
  const cache = await caches.open(MUSIK);
  const key = new Request(req.url);
  let hit = await cache.match(key);
  if (!hit) {
    const net = await fetch(key);
    if (!net.ok) return net;
    await cache.put(key, net.clone());
    hit = net;
  }
  return rangeResponse(req, hit.clone());
}

async function core(req) {
  const hit = await caches.match(req, { ignoreSearch: true });
  if (hit) return hit;
  try {
    const net = await fetch(req);
    if (net.ok && new URL(req.url).origin === location.origin) {
      const c = await caches.open(CORE); c.put(req, net.clone());
    }
    return net;
  } catch (err) {
    if (req.mode === 'navigate') return caches.match('./index.html');
    throw err;
  }
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(isMusic(url) ? music(e.request) : core(e.request));
});
