// TaskDeck スマホ版：画面ファイルを端末に保存して、電波が弱くても起動できるようにする
const CACHE = "mytasks3-pages-v440";
const FILES = ["./", "./index.html", "./today.html", "./manifest.webmanifest", "./manifest-today.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // GAS との通信には関与しない
  e.respondWith(
    // ブラウザの一時保存（HTTPキャッシュ）を使わず、毎回 GitHub に新しい版が無いか確認する
    fetch(e.request, { cache: "no-cache" })
      .then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request).then((m) => m || caches.match("./index.html")))
  );
});
