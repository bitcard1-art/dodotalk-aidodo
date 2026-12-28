/* 도도톡 (DODO Talk) 서비스 워커 — 앱 설치 조건용 최소 워커.
   네트워크 우선: 캐시로 옛 화면이 남지 않게 요청을 가로채지 않는다.
   v56: ⚙️ 설정 B안 — 가짜·중복 7종 정리, 계정(로그아웃·계정 전환), 방별 알림 끈 목록, 글자 크기(작게/보통/크게),
        AIDODO → 판크 Push 공개 범위 6/6 보기, 앱 버전·업데이트 새로고침, 약관·고객센터, 방 ☰ 설정 바로가기. */
var VERSION = 'dodotalk-v56-settings-b-20261228';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(){ /* pass-through */ });
