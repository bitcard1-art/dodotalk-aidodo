/* 도도톡 (DODO Talk) 서비스 워커 — 앱 설치 조건용 최소 워커.
   네트워크 우선: 캐시로 옛 화면이 남지 않게 요청을 가로채지 않는다.
   v51: 모바일 화면 고정(확대·좌우 밀림 차단) 배포와 함께 버전을 올려 기존 폰의 워커 갱신을 유도한다. */
var VERSION = 'dodotalk-v51-mobilelock-20261228';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(){ /* pass-through */ });
