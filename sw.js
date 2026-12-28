/* 도도톡 (DODO Talk) 서비스 워커 — 앱 설치 조건용 최소 워커.
   네트워크 우선: 캐시로 옛 화면이 남지 않게 요청을 가로채지 않는다.
   v52: 도도톡 단체방 서버(boardroom) 대화 자동 동기화 — 방을 열 때 서버 스레드 메시지를 병합·표시(새 기기·빈 저장소에서도 대화 유지)와 함께 버전을 올려 기존 폰의 워커 갱신을 유도한다. */
var VERSION = 'dodotalk-v52-serversync-20261228';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(){ /* pass-through */ });
