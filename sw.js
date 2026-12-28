/* 도도톡 (DODO Talk) 서비스 워커 — 앱 설치 조건용 최소 워커.
   네트워크 우선: 캐시로 옛 화면이 남지 않게 요청을 가로채지 않는다.
   v57: 외부 직통 상담방 딥링크 ?talk=d2 — 도도톡 메인 목록 건너뛰고 유진서 본부장 1:1 상담방 직행,
        첫 인사·헤드라인·연결 배지·판크 창구 프롬프트를 바이어 눈높이(내부 용어 금지)로 전환 + layers_5(쉬운 우리말 카톡체) 전달. */
var VERSION = 'dodotalk-v57-talk-direct-20261228';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(){ /* pass-through */ });
