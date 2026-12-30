/* 도도톡 (DODO Talk) 서비스 워커 — 앱 설치 조건용 최소 워커.
   네트워크 우선: 캐시로 옛 화면이 남지 않게 요청을 가로채지 않는다.
   v69: (2026-12-30) 조율 대화 → 비교표 행 → 승인 카드 숫자 완전 동기화(유진서 d2 · 배은영 d4).
        사람 메시지에서 품목·수량·단가·합계(구매 분할)와 숙박 유지·변경안(방 배정·총요금·취소료·1인당 부담, 기준 없는 값은 '가정')을 구조화해
        비교표 행으로 세우고, 승인 카드 금액·예산 판정이 같은 숫자를 읽는다. 승인 한도 미설정 의장은 합의 합계 승인 카드(승인/거절)로 확인하고,
        대화와 무관한 시드 기본값(1/7·온라인·옛 제안 금액·100,000원)은 카드에서 금지(없으면 '합의 없음'). engine.js?v=69 캐시 버스터.
   v68: (2026-12-30) 🔒 일반인·비로그인 노출 차단(내부·B2B 전용) — 비로그인·비관리자에게는 '🔒 관계자 · B2B 전용' 잠금 화면만(본부장 명단·대화 목록·사이드바·시트·기준 0글자).
        ?talk=d2 등 B2B 직통 상담 링크의 외부 손님에게는 담당자 1:1 상담 창구만 최소 노출(☰ 내부 시트·승인·기준 없음).
        관계자 = AIDODO 통합로그인 관리자(의장) 세션. <meta name="robots" content="noindex,nofollow"> + robots.txt Disallow / 유지. engine.js?v=68 캐시 버스터.
   v67: (2026-12-30) 협상·분할 금액 ↔ 카드 완전 동기화 — 사람 자연어("800개 480원, 1200개 462원", "938,400원으로 맞춰줘")와 유진서(AI) 답장("총 938,400원") 양쪽에서 최신 합의 합계를 뽑아 단일 상태(room.negotiation)로 비교표·예산 판정·승인 카드·금액 확인 칩에 반영. 모호하면 옛 금액 대신 '최신 금액 확인 필요' + 후보 금액 칩. engine.js?v=67 캐시 버스터 강제 갱신.
   v66: (2026-12-30) 대화 중 협상·정정된 분할 합계 금액 반영 — "합계 93만 원 / 938,400원으로 정정" → 비교표·승인 카드 금액(planAmount) 갱신 + 예산 초과 판정 재계산(engine.js parseNotes·total 지시).
   v65: (2026-12-29) 보안 — 공개 engine.js SEED 에서 금지 6개 시드 금액(approval_limit_krw·budget_cap_krw·proposal_krw·per_person_cap_krw) 전량 제거(null),
       타이틀·메타·안내의 미완성 표기 제거(정식 표기 '도도톡 (DODO Talk) — AIDODO').
   v64: (2026-12-29) 마이도도 v2 2단계 10문 테스트 결함 5건 — ① 응답 지연/오류 시 즉시 시연 폴백 대신 백오프 재시도 + 정직 안내("지금 응답이 잠시 지연되어 확인하지 못했어요. 다시 말씀해 주세요.")
       ② 승인 카드 UI(APR-DRY-… [승인]/[반려] → /v1/admin/boardroom/mydodo/approvals/:aid/decide + execute)
       ③ 응답 배지 — 도구가 돌려준 접수 가안·승인 요청이 있으면 '기록됨 … (dry-run)', 없으면 '안내만 · 저장된 기록 없음'.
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
var VERSION = 'dodotalk-v69-negotiation-sync-20261230';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(){ /* pass-through */ });
