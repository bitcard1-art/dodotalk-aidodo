/* 도도톡 (DODO Talk) 서비스 워커 — 앱 설치 조건용 최소 워커.
   네트워크 우선: 캐시로 옛 화면이 남지 않게 요청을 가로채지 않는다.
   v53: 도도톡 단체방 서버(boardroom) 대화 자동 동기화(같은 제목 스레드 병합·조회 실패 가드 포함) — 기존 폰의 워커 갱신·1회 새로고침 유도. */
var VERSION = 'dodotalk-v53-serversync-20261228';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(){ /* pass-through */ });
