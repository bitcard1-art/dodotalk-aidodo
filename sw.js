/* 도도톡 (DODO Talk) 서비스 워커 — 앱 설치 조건용 최소 워커.
   네트워크 우선: 캐시로 옛 화면이 남지 않게 요청을 가로채지 않는다.
   v63: (2026-12-29) 폴백 응답(localReply)에서 내부 예산 상한(budget_cap_krw) 노출 버그 수정 — 마이도도 v2 P0-2.
   v62: 하단 4탭 [친구 | 채팅 | 🚨 중요 | 판크] — '중요' 전용 탭 신설.
        · 섹션 A 의장 승인 대기: 어드민 #approvals 와 같은 정본 API GET /v1/admin/approvals?status=pending (관리자 SSO 쿠키) →
          카드마다 [승인]/[반려] + 카드 안 한 번 더 확인(메모 선택) → POST /v1/admin/approvals/:decision_key/decide.
          관리자 세션이 없으면(401) 가짜 목록 없이 "관리자 로그인 시 실제 승인 목록이 표시됩니다" 안내만.
        · 섹션 B 도도톡 방 중요 이슈: S.state.rooms 최근 메시지에서 키워드(승인·결재·보류·장애·오류·FAIL·502·계약·단가·환불·발송·미결·긴급·이슈)
          자동 추출 → 방별 묶음 → 누르면 그 방으로 바로 점프.
        · 상단 요약 칩(승인 대기 N · 톡방 이슈 M · 전체 새로고침) + 하단 탭 빨간 숫자 배지.
   v61: 친구 탭 — '본부장 d2~d13' 범위 표기 정정(옛 d2~d12) + 목록 기본 펼침(첫 진입에 전원 보임 · 접기 토글 유지).
   v60: 외부 바이어 직통 상담방(ext_talk)은 관리자 로그인 세션이 살아 있어도 내부 /v1/admin/boardroom 경로를 타지 않고 항상 바이어용 공개 /v1/pro/panc/ask 경로로만 답한다(TRACE·정본·승인선·마이도도·판크 금지).
   v59: 단톡방 ↩ 답장·@이름 지목 → API 에 reply_to_name·target_speaker 전달, 지목된 본부장 1명만 구체 답변(13명 전원 답변 대신).
   v58: 빈 방 안내 문구(#chatEmpty — 하얀 공백 방지) + 친구 탭 그룹 빠른 버튼을 preset_id 기준으로 정확히 열기(본부장 13명 ↔ 지인 시연 혼동 방지).
   v57: 외부 직통 상담방 딥링크 ?talk=d2 — 도도톡 메인 목록 건너뛰고 유진서 본부장 1:1 상담방 직행,
        첫 인사·헤드라인·연결 배지·판크 창구 프롬프트를 바이어 눈높이(내부 용어 금지)로 전환 + layers_5(쉬운 우리말 카톡체) 전달. */
var VERSION = 'dodotalk-v63-pancbase-budgetleak-fix-20261229';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(){ /* pass-through */ });
