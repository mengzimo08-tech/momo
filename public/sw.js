// 目前只是让浏览器认为这是一个可安装的 PWA,不做任何离线缓存,
// 避免缓存到过期的收藏数据。
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // no-op:直接走网络,不拦截
});
