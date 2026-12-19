// Klingensturm Service Worker
// Bei jedem Update VERSION hochzählen, dann laden Handys die neue Version.
const VERSION = 49;
const MUSIK = 'ks-musik-v1'; // Musik bleibt über Updates gespeichert (nur ändern, wenn sich Musik ändert)
const CORE_FILES = [
  './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './daten/grafik.js', './daten/sounds.js', './daten/bosse.js'
];
// HTML und ausgelagerte Tabellen bilden einen Stand. SHA-256 über UTF-8-Text mit LF.
const INDEX_DIGEST = 'bec3f5538a29d6422ddc2fe9ebcd2d662a183bff6a1994f26726247634224d92';
const CORE_DIGESTS = {
  './daten/hud-editor.css': '31f935033011bffd6e6cc81fec4924ce5d7d1dc6c3c2dc1a26b6a503070e40d7',
  './daten/hud-editor.js': '5c8bf539996f55477440c5cefe667eb07d3d8b0a86daa42035aedd0d1cddb8ad',
  './': INDEX_DIGEST,
  './index.html': INDEX_DIGEST,
  './daten/loot.js': '43da753ce034f25c71be1e5cdb95ccdad928397d01e5a1801f123dccbafb8026',
  './daten/modi.js': '891d7b637701c0b110991f895b5f6923a185f704d55b22740efd0bb09df06c59',
  './daten/gegner.js': '449d60842cfe676b16d248f4ff4c44c0bd71e74a6a7f51599e7b46c01e64965b',
  './daten/waffen.js': '60437f96e8bd57947845d8783d3546f5276c7e0cd2efc0f3ddf22619d5e1ccd4',
  './daten/ruestungen.js': '29961e8bd3e5ebaeb3fdd8082c0650d9f1be45e8d5abb9af47fad8f3a9318d4c',
  './daten/unikate.js': '1ec2fc96f60d413ebaa37fd9316ba30c02313227d1d76b9db6ea9ff75ea3e923',
  './daten/sets.js': '6f0c06df429f095037bebb1aade0dee76e8a489c5b980b4c0c20c36c0d316c5c'
};
// Installierende Worker schreiben getrennt vom Cache des noch aktiven Stands.
const CORE_PREFIX = 'ks-core-v';
const CORE = CORE_PREFIX + VERSION + '-' + INDEX_DIGEST;

const reload = path => new Request(path, { cache: 'reload' });

async function precache() {
  const verified = await Promise.all(Object.entries(CORE_DIGESTS).map(async ([path, expected]) => {
    const request = reload(path);
    const response = await fetch(request);
    if (!response.ok) throw new Error(`Precache ${path}: HTTP ${response.status}`);
    const body = (await response.clone().text()).replace(/\r\n/g, '\n');
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
    const actual = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
    if (actual !== expected) throw new Error(`Precache ${path}: unerwarteter Dateistand`);
    return [request, response];
  }));
  const cache = await caches.open(CORE);
  await cache.addAll(CORE_FILES.map(reload));
  await Promise.all(verified.map(([request, response]) => cache.put(request, response)));
}

self.addEventListener('install', e => {
  // The old release still saves on unload. Let all its controlled pages close first.
  e.waitUntil(precache());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith(CORE_PREFIX) && k !== CORE).map(k => caches.delete(k))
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
  const cache = await caches.open(CORE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  try {
    const net = await fetch(req);
    if (net.ok && new URL(req.url).origin === location.origin) {
      cache.put(req, net.clone());
    }
    return net;
  } catch (err) {
    if (req.mode === 'navigate') return cache.match('./index.html');
    throw err;
  }
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(isMusic(url) ? music(e.request) : core(e.request));
});

self.addEventListener('message', e => {
  if (e.data?.type === 'KS_VERSION') e.ports[0]?.postMessage({ version: VERSION, saveHandoff: 1 });
});
