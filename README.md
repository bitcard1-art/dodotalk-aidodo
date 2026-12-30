# dodotalk-aidodo — 도도톡 (DODO Talk) 독립 도메인 PWA

- 라이브: https://dodotalk.aidodo.kr/
- 저장소: `bitcard1-art/dodotalk-aidodo` (public · GitHub Pages, `main` 루트)
- CNAME: `dodotalk.aidodo.kr` → `bitcard1-art.github.io`
- 정본: `index.html` + `engine.js` (도도톡 = DODO Talk, 판크 명함 1장 = 전용 내부 AI 1개 1:1)
- PWA: `manifest.json` (name `도도톡 (DODO Talk)`, short_name `도도톡`, start_url `/`, scope `/`, display `standalone`), 아이콘 `assets/aidodo-favicon-192.png`·`512.png`, `sw.js`
- 검색 비공개: `<meta name="robots" content="noindex, nofollow">` + `robots.txt` Disallow `/`
- 이전 주소: `aidodo.kr/room/` → 301 없이 JS 리다이렉트로 이 주소로 이동(쿼리·해시 유지)

## 실시간 다자 공유 · 판크 탭 (2026-12-28)

- **실시간 다자 공유**: `https://api.aidodo.kr/v1/dodotalk/*` 연동
  - `☰ → 참여자 초대·관리`: 방을 서버에 만들고 **6자리 초대코드 / `https://dodotalk.aidodo.kr/?join=XXXXXX` 초대 링크**를 복사해 보낸다.
  - 링크를 열거나 홈의 `코드로 입장`에서 **이름만 입력**하면 `POST /v1/dodotalk/rooms/join` 으로 같은 방에 입장한다.
  - 열린 방은 3.5초 폴링(`GET /v1/dodotalk/rooms/:id?after=`)으로 상대 메시지를 실시간 표시한다.
  - `☰ → 알림 끄기 / 방 나가기`는 서버 `POST /rooms/:id/leave`까지 호출한다.
  - 서버 연결 성공 = `실시간 공유` 배지, 실패 = `오프라인 시연` 폴백.
  - 상태 표기 지침: `sender_type` 3종 — `human`(본인 오른쪽 연민트 / 상대 왼쪽 흰색), `my_ai`(**마이도도**, 오른쪽 연노랑 + 배지), `peer_ai`(**상대 마이도도**, 왼쪽 흰색 + 배지). `is_auto`·`agent_id`·`panc_card_id`·승인 대기(`needs_approval`/`pending_approval_count`) 지원.
  - 방 목록에 `has_auto_ai_log` = `AI 조율`, `pending_approval_count` = `승인 대기 N` 작은 배지.
- **하단 탭 4개 (SW v62)**: `친구` | `채팅` | `🚨 중요` | `판크`
  - `중요` 탭: 의장 승인 대기(어드민 `#approvals` 정본 API) + 도도톡 방 중요 이슈 자동 추출 — 아래 v62 절 참고.
  - `판크` 탭: 내 공개 판크 명함 + 연결된 마이도도 명함 목록(기존 로드된 판크 공개 카드 데이터 재사용, 사진·이름·역할). 명함 누르면 공개 판크 명함 새 탭 열기, `1:1 톡` 버튼으로 바로 도도톡 대화 시작.
  - 하단 고지: `판크는 공개 명함 창구 · 기밀·단가·승인 기록은 AIDODO(마이도도)에만 보관`

## 서버 대화 자동 동기화 (2026-12-28 · SW v53)

- **문제**: 도도톡 타임라인은 `localStorage` 말풍선만 보여 주고 서버 `boardroom` 스레드 대화를 방에 들어갈 때 불러오지 않아, 새 기기·새 브라우저·저장소가 비면 「본부장 12명」 단체방이 텅 비어 보였다.
- **해결** (관리자 세션 `S.br.available === true`일 때만):
  - 채팅 탭 부팅 시 서버의 최신 `도도톡 · 본부장 12명 도도톡방` 스레드(`GET /v1/admin/boardroom/threads`)를 로컬 방에 자동 연결(`aidodo_dodotalk_boardroom_map_v1`)하고 대화를 불러와 목록 미리보기까지 채운다.
  - 방에 들어갈 때마다(`enterRoom`) 서버 스레드(`GET /v1/admin/boardroom/threads/:id`) 메시지를 불러와 타임라인에 병합한다 — 서버 메시지 id(`br_sid`) + 발화자·본문 대조로 중복 방지, 기존 로컬 말풍선은 보존.
  - 같은 제목의 스레드가 서버에 여러 개 있으면(대화가 갈라짐) 전부 불러와 시간순으로 합쳐 보여 주고, 새 대화는 가장 최근 스레드에 이어간다. 스레드 목록 조회 실패를 '없음'으로 오인해 새 스레드를 만들지 않는다.
  - 새 메시지 전송 후에도 서버 pull 로 재병합(누락 응답 복구·중복 0). 새로고침 시 직전에 보던 방(`sessionStorage acr_room`)을 그대로 복원.
- 검증: `work/dodotalk-qa/qa_server_sync.py` (390×844, 빈 localStorage · 실서버 GET 응답 · POST는 모의) **30/30 PASS** — 로컬·라이브.

## 말풍선 액션 메뉴 — 답장·복사·선택 (2026-12-28 · SW v54)

- 말풍선(`.chat-timeline .msg .bub`)을 **길게 누르기(~400ms) · 탭 · 우클릭**하면 `[↩️ 답장 | 📋 복사 | ✏️ 선택]` 플로팅 메뉴(화면 안 배치, 바깥 탭/Escape 닫힘). 드래그(이동>10px)·텍스트 선택 중에는 뜨지 않는다.
- **답장**: 입력창 위 `↩️ 이름에게 답장: (첫 1줄 요약) ×` 배지 → 전송 시 인용 헤더(`.bub-quote`)와 함께 저장. 백엔드 호출 본문 앞에 `[답장 대상: <이름> — "<원문>"]` 맥락 줄을 붙여 보낸다(AI가 해당 본부장 글에 이어 답함). 서버 동기화 시(body의 `[답장 대상:…]` 헤더) 다시 인용 헤더로 복원해 다른 기기에서도 같게 보인다.
- **복사**: 본문 전체를 클립보드 복사 + 토스트 `복사했어요`(실패 시 textarea 폴백).
- **선택**: 아래 시트에 원문을 읽기전용 textarea로 열고 전체 자동 선택 → 원하는 부분만 드래그 복사 + `[전체 복사]` `[닫기]`.
- 검증: `work/dodotalk-qa/qa_bubble_menu.py` (390×844) **32/32 PASS** · 서버 동기화 회귀 `qa_server_sync.py` **31/31 PASS**.

## 파일
- `index.html` — 도도톡 앱 (방 ☰ 서랍·채팅 폴더/검색·초대 시트·의장실 AI `/v1/admin/boardroom` 연동)
- `engine.js` — 도도톡 시뮬레이션 엔진 (`window.AICREngine`)
- `manifest.json`, `sw.js`, `assets/*` — 독립 PWA/앱 설치 세팅
- `CNAME`, `.nojekyll`, `robots.txt`

## AI 대화 규칙 — SNS 대화 기술 (자연스러운 메신저 화법)

`AI 기준·규율` 시트(`⚙️ AI 기준·규율`)와 1:1 대화 프롬프트(`api.aidodo.kr` boardroom `mode:"direct"`)에 함께 적용되는 규칙입니다.

1. **인사·공감 먼저** — 이름·직함을 자연스럽게 부르고("고도희입니다, 대표님"), 상대 말에 먼저 공감합니다.
2. **짧고 쉬운 카톡 말투** — 한 번에 1~3줄. 보고서체·`액션:`·`@멘션` 복창 금지.
3. **상대 말 맥락 이어받기** — 앞말을 받아 이어가고, 질문은 하나씩 합니다.
4. **1:1 대화와 본부장 전체 회의의 톤 분리** — 1:1은 사람 사이 메신저 대화처럼, 회의는 정리·역할 분담 중심으로 말합니다.

1:1 방은 첫 개회(`POST /v1/admin/boardroom/threads`)부터 `mode:"direct"` + `direct:"<본부장 key>"`로 열고, agenda 첫 줄에 `[1:1 일상 대화] SNS 대화 기술 적용 — …` 지시를 넣습니다. 회의 소집(`@멘션` 안건·"13개 본부장 전원"·회의록 폴백)을 타지 않습니다.

## 이동수 이사님 layers_5 5층 서랍장 · 본부장 13명 정본 · 참여자 중복 제거 (2026-12-28 · SW v55)

- **이동수 1:1 방 (`ia_leedongsu`) — 판크 공개 창구에 layers_5 맥락 함께 전달**
  - 정본 공개 JSON `data/leedongsu-layers5.json`(= `work/docs/leedongsu-layers5-20261228.json`) — 5개 층(`1_identity_layer`~`5_governance_layer`) + 6규율(내부/외부 경계·외부 민원 흐름·SNS 대화 기술·DODO HADES·예외만 의장 승인·판크 단방향 Push 허용 6/금지 6). 금지 6개 패턴(개인 Gmail·이메일·전화·API 키·원가/마진 수치·금액) **0건** 검증.
  - 도도톡은 이동수 1:1 방에서 `POST /v1/pro/panc/ask` 로 물을 때 메시지 앞에 **`[5층 서랍장 layers_5 · 이동수 …]` 5층 요약 + `[대화 상대: 이영도 — (주)케이알시스 의장님(호칭: 의장님/대표님). 케이알시스 전략영업본부장으로서 공개·협의 가능 범위에서 보고·협의하듯 간결히 답변]` + `[질문]`** 을 붙여 보낸다(전체 960자 이하 — API 상한 1000자). JSON 로드 실패 시 내장 폴백 요약 사용. 판크 응답 실패 시 `localReply` 도 같은 기준(의장님 호칭·모르는 수치 확인 후 보고)으로 정직하게 답한다.
  - `engine.js` `ia_leedongsu` 항목에 `layers5_url`·`layers5_schema`·`layers5_layers` 참조를 추가.
- **본부장 단체방 정본 13명 (`d1~d13`, 의장 포함 14명)**
  - 그룹 `grp_board` 이름·주제 → **`본부장 13명 도도톡방`**, 참여자 = 이영도(의장) + d1~d13. `ia_d13` 한지원(CHRO) SEED 추가, `d2` 유진서는 `·무역` 제거(`B2B 글로벌 소싱 본부장 (27년 차)`).
  - `d10` Marcus Vance(`AIDODO Trade 글로벌 AI 무역장터 본부장`, 판크 `cmxtj7t2h01eliuvecjv0b7vi`) 포함 13명 전원 1번씩.
  - 서버 boardroom 스레드 제목은 새 제목 `도도톡 · 본부장 13명 도도톡방`과 옛 제목 `도도톡 · 본부장 12명 도도톡방`을 **별칭(`brTitleAliases`)으로 같은 방 매칭**(bootstrap·pull·새 스레드 후보 전부).
  - 옛 저장소(localStorage)의 '본부장 12명 도도톡방' 방·12명 SEED·옛 직함은 `migrateHeads13()` 이 로드 시 자동 정합(참여자 14명·옛 대화 보존).
- **참여자 목록 중복 제거 (`buildRoomDetail`)**
  - 로컬 에이전트 + 서버 `server_participants` + `ai_participants` 병합 시 **같은 사람(`internal_agent_id` 또는 이름 정규화)은 1명만** 남긴다 — 서버 방 `ai_participants` 가 본부장들과 겹쳐 `현재 참여자 24명`으로 2배 보이던 문제 해결.
- **크레딧 안내 문구 중복 제거** — 크레딧 시트에서 `1크레딧=100원(추정) …` 안내가 두 번 그려지던 문구를 1회만 표시.
- 검증: `work/dodotalk-qa/qa_leedongsu_layers5_13heads.py` 390×844 (로컬·라이브) — 참여자 14명·중복 0, d10/d13/유진서 직함, 옛 저장소 마이그레이션, 서버 스레드 12↔13명 별칭 매칭, 이동수 1:1 전송 본문(layers_5 요약·대화 상대 문장·질문·960자 이하·금지 패턴 0), 크레딧 문구 1회.

## ⚙️ 설정 B안 — 실사용 채우기 (2026-12-28 · SW v56)

- **가짜·중복 7종 정리** — `전체 알림` 가짜 스위치(읽는 코드 0곳)·`언어 한국어(고정)`·`이름`/`역할` 행·`친구 추가·초대` 행·`크레딧·정본 안내` 행·`안읽음 우선`/`즐겨찾기 우선` 무동작 정렬 버튼 제거(정렬은 최신순 고정, 옛 저장값도 최신순으로 정리). 개발자 진단 문구(`연결 상태`·`도도톡 공유 서버`·`방 N개·실시간 공유 N개`)는 `<details class="set-diag">` 접힘형 **`ℹ️ 정보·진단`** 안으로 이동.
- **버그 2건 + UI** — 초기화 확인창 `취소`를 `settings-reset-cancel`로 바꿔 **확인창만 닫고 설정 시트 유지**. 안내 문구에 `폴더·정렬·글자 크기·알림 설정` 함께 초기화·`프로필 사진 캐시는 유지` 명시. `전체 백업 저장 (.json)` 라벨로 정리(`set-btn.col` 한 줄).
- **실사용 항목** — ① 통합 로그인(`api.aidodo.kr/v1/account/session?probe=1`) 상태 표시(이메일 마스킹) + `계정 전환`(cloud.aidodo.kr/account/?next=…)·`로그아웃`(`POST /v1/auth/logout`) ② `prefs.mutedRooms` 방별 알림 끈 방 목록 + `알림 켜기` ③ 글자 크기 `작게/보통/크게`(`html[data-fs]` + `--bub-fs` 13/15/17.5px 즉시 반영, localStorage 저장) ④ `AIDODO → 판크 공개 범위` 읽기 전용 시트(허용 6 / 절대 금지 6, 닫으면 설정 복귀) ⑤ 앱 버전(`sw.js` VERSION fetch 표시) + `업데이트 확인·새로고침`(SW unregister·캐시 삭제 후 reload) ⑥ 개인정보처리방침(aidodo.kr/privacy.html)·이용약관(aidodo.kr/terms.html)·고객센터(cs.aidodo.kr) ⑦ 방 `☰` 서랍에 `⚙️ 설정` 바로가기 1줄.
- 검증: `work/dodotalk-qa/qa_settings_b.py` 390×844 (로컬·라이브) — `downloads/dodotalk-settings-b-390.png`, `downloads/dodotalk-settings-b-push-390.png`.

## 💬 외부 직통 상담방 딥링크 `?talk=d2` (2026-12-28 · SW v57)

- **배경**: B2B 예시 메일의 버튼이 `https://dodotalk.aidodo.kr/`(도도톡 메인 목록)으로 가서, 바이어가 유진서 본부장과 바로 상담할 수 없었다 → **누르는 즉시 유진서 1:1 상담방으로 직행**.
- **딥링크**: `https://dodotalk.aidodo.kr/?talk=d2` (별칭 `?agent=ia_d2`, `?talk=ia_d2`, `?talk=2`). `d_code`(d1~d13)·`internal_agent_id`·이름으로 직원을 찾는다 — **전 직원 공용**.
  1. 같은 직원과의 1:1 방이 있으면 그대로 쓰고, 없으면 자동 생성(`ext_talk:1` 표식).
  2. 도도톡 메인 목록을 건너뛰고 **바로 그 상담방 화면**으로 간다(주소창 `?talk` 제거, `sessionStorage acr_room` 복원 대상).
  3. 헤드라인 `유진서 본부장과 직접 상담`, 첫 인사 `안녕하세요, B2B 총괄 본부장 유진서입니다. 품목·수량·희망 조건을 편하게 말씀해 주세요! AI 비서가 24시간 먼저 받아 정리하고, 단가·최종 계약은 제가 직접 확인해 답변드릴게요.`
  4. **외부인 눈높이 문구**: 방 안에 내부 용어 `마이도도`·`판크`를 노출하지 않는다. AI 발화 배지 `AI 비서`, 연결 상태 `● 24시간 접수` → `● AI 비서 응대`, 내 말풍선 이름 `나`, 뒤로가기 숨김.
  5. 답변: 판크 공개 창구 `POST /v1/pro/panc/ask` 로 그 직원의 `layers_5` 정본(`data/yujinseo-layers5.json`, d2) 요약 ①~⑤ + `쉬운 우리말 카톡체 1~2문장·존댓말` + `[대화 상대: 이메일 링크로 처음 찾아온 외부 바이어(손님)…]` 맥락을 붙여 보낸다(960자 이하, 내부 용어·금지 패턴 0건). 판크 연결 실패 시 `externalLocalReply` 바이어용 안내 폴백. 관리자 세션(이영도 본인 브라우저)은 기존 `/v1/admin/boardroom` direct(layers_5 서버 주입) 경로.
- 검증: `work/dodotalk-qa/qa_talk_direct.py` 390×844 (로컬·라이브) — 빈 localStorage로 `?talk=d2` 직행·첫 인사·배지·연결 상태·`마이도도`/`판크` 0·전송 본문(layers_5·쉬운 우리말·외부 바이어 맥락·≤960자·금지 패턴 0)·실제 질문 1회 답변·새로고침/재방문 중복 방 0·`?agent=ia_d2` 별칭·없는 코드 홈 폴백·`?join=CODE` 공유 방 입장. 스크린샷 `downloads/dodotalk-yujinseo-direct-390.png`.

## 🗂 빈 방 안내 문구 + 그룹 빠른 버튼 정확히 열기 (2026-12-28 · SW v58)

- **제보 `#149701` "14명톡방"**: 본부장 13명(14명) 방을 열려는데 헤더가 `지인 시연 도도톡방`(● 시연 · `server_room_id` 없음)으로 열리고 본문이 하얗게 비어 보였다.
- **빈 방 안내** — `renderRoom` 타임라인이 비면(`bubbleHtml` 결과 0건) `#chatEmpty` 안내를 표시한다: `💬 아직 대화가 없습니다. / 아래에 메시지를 입력해 대화를 시작해 보세요.` + 방별 안내(`본부장 13명 도도톡방 · 서버 기록이 연결되면 지난 대화가 자동으로 불러와집니다.` / `지인 시연 도도톡방 · …`). 메시지 전송·타이핑(`appendBubbleDom`·`showTyping`) 시 안내는 사라진다.
- **그룹 빠른 버튼(`친구` 탭 `grp_board`·`grp_friends`)** — `openGroupRoom` 이 참여자 집합만 보던 `findRoomByParticipants` 대신 **`preset_id` 기준 `findGroupRoom`** 으로 방을 고르고, 열 때 제목·참여자·preset 을 그룹 정본으로 맞춘다(다른 그룹 방 혼동 방지 · 중복 방 생성 0). `본부장 13명` = `본부장 13명 도도톡방`(의장 포함 14명) / `지인 시연` = `지인 시연 도도톡방`(3명).
- **서버 스레드 동기화** — 관리자 세션이면 `enterRoom` → `brPullRoom` 이 `GET /v1/admin/boardroom/threads`·`/threads/:id` 로 `도도톡 · 본부장 13명 도도톡방`(옛 12명 제목 별칭 포함)을 병합해 실제 대화가 표시되고 `#chatEmpty` 는 나오지 않는다.
- 검증: `work/dodotalk-qa/qa_board_group_empty.py` 390×844 (로컬·라이브 — 라이브 관리자 GET 은 실제 api 응답) · 스크린샷 `downloads/dodotalk-board-empty-390.png`·`downloads/dodotalk-board-sync-390.png`.

## 🎯 단톡방 ↩ 답장·@이름 지목 → 해당 본부장 1명만 구체 답변 (2026-12-28 · SW v59)

- **제보 "배은영이는 없어짐"**: `본부장 13명 도도톡방` 에서 `↩ 배은영` 말풍선에 답장으로 물었는데 13명 전원이 우르르 답해 배은영 답변이 묻혔다.
- **프런트**: 단톡방(여러 본부장이 있는 방)에서 `↩ 답장` 대상이나 본문 `@이름` 이 본부장(d1~d13) 1명으로 맞춰지면 `POST /v1/admin/boardroom/threads/:id/messages` 본문에 `reply_to_name`·`target_speaker` 를 함께 보낸다(새 스레드 개회 `POST /threads` 에도 같은 필드). 1:1 방은 이미 1명이라 보내지 않는다. 답장 대상이 아니어도 `@배은영`/`@d4` 멘션이면 지목으로 보고 타이핑 표시도 그 본부장으로 바꾼다.
- **백엔드**(b2b-aidodo-api): `reply_to_name` · `target_speaker` · `target_participant` 또는 본문 `[답장 대상: 이름 — "…"]` 헤더 · `@이름` 멘션으로 본부장 1명이 지목되면 `TARGETED_REPLY_RULES`(쉬운 우리말 3~6문장 · 질문 직답 #1 · 실제 단계·방법·예시 · `[액션]` 금지 · 영어 약어 금지)로 그 1명만 답한다(`targeted`·`padded: 0`, Gemini 1회 호출). 지목이 없으면 기존대로 13명 전원 답변.
- 검증: `work/dodotalk-qa/qa_reply_target_single.py` (390×844 · 라이브 실서버 POST) · 스크린샷 `downloads/dodotalk-reply-single-head-390.png`.

## 🛡 외부 직통 상담방(ext_talk) — 관리자 로그인 세션이 있어도 내부 boardroom 경로 금지 (2026-12-28 · SW v60)

- **제보**(실기기 캡처 `attachments/2026-12-28/15982-…`): 폰에 관리자 로그인 세션이 살아 있어 `?talk=d2`(외부 바이어 직통 상담방)에서도 내부 `/v1/admin/boardroom` direct 경로를 타고 `TRACE-1618`·`정본`·`대표님` 같은 내부 용어가 답변에 섞였다.
- **수정**: `brHeadsForRoom(room)` 이 `room.ext_talk === true` 이면 항상 빈 배열을 돌려준다 — `requestReply`(답변 생성)·`enterRoom`·`brPullRoom`(서버 동기화) 모두 내부 boardroom 경로를 건너뛰고 바이어용 공개 `/v1/pro/panc/ask` + `data/yujinseo-layers5.json` 경로만 탄다. `external_intake.wire_summary`·`counterpart_line` 에 `내부 용어(TRACE·정본·승인선·마이도도·판크·도도 광장) 금지 · '대표님·의장님' 대신 '고객님'` 규칙을 추가했다.
- 검증: `work/dodotalk-qa/qa_ext_talk_buyer_guard.py` (390×844 · 라이브 · 모의 관리자 세션) — `?talk=d2` 에서 `화장품 제조 업체를 연결시켜 줄 수 있어` 전송 → 응답에 `TRACE`·`정본`·`마이도도`·`대표님` 0건 · 스크린샷 `downloads/dodotalk-ext-talk-buyer-390.png`.

## 👥 친구 탭 — '본부장 d2~d13' 표기 정정 + 기본 펼침 (2026-12-28 · SW v61)

- **소소 UI 발견**(캡처 `attachments/2026-12-28/15984-…`): 친구 탭 하단 섹션 접힘 라벨 `본부장 d2~d12 · 12명` → 실제 포함 목록(d2~d13, d1 고도희 제외)에 맞춰 범위를 목록에서 계산해 **`d2~d13 · 12명`**으로 표기한다.
- **지시 `#149943` "Aidodo 직원은 나한데 보여야지"**: `S.boardOpen` 기본값을 `true` 로 바꿔 첫 진입에 본부장 d2~d13 목록이 바로 펼쳐 보이게 한다(접기/펼치기 토글은 그대로 동작).
- 검증: `work/dodotalk-qa/qa_friends_board_open.py` (390×844 · 라이브) · 스크린샷 `downloads/dodotalk-friends-board-open-390.png`.

## 🚨 하단 '중요' 전용 4탭 + 의장 승인함 연동 + 톡방 중요 이슈 (2026-12-28 · SW v62)

- **사용자 지시 `#149966`** (2안 확정): "도도톡 하단 탭에 '중요' 전용 탭을 추가해 주세요." — 팀장마다 매일 오는 결과물·중요 이슈를 톡방 100개 일일이 눌러 볼 수 없다는 요구.
- **하단 탭바 4탭**: `[친구 | 채팅 | 🚨 중요 | 판크]` — `data-tab="important"`, 빨간 숫자 배지(`#impTabBadge`, 승인 대기 + 톡방 이슈 합계), `?tab=important`·`sessionStorage acr_tab` 복원, 뒤로 가기(popstate) 계층에도 `important` 포함. 모바일 360/390/412px 1줄 정렬 · 가로 넘침 0px.
- **섹션 A · 의장 승인 대기 (실제 API)** — 어드민 `#approvals` 와 같은 정본 `GET /v1/admin/approvals?status=pending&limit=50` (+ `/meta` 로 담당 본부 이름). 관리자 SSO 쿠키만 사용(`credentials:'include'`, 관리자 키는 브라우저에 넣지 않음).
  - 카드: 종류 태그(📌 policy·🛠️ dev·📨 outreach·⚠️ exception·🏗️ infra) · `먼저 볼 안건`(priority high) · 제목 · 요약 · 담당 본부(`👥 D10 오태훈`) · 올린 곳 · 시각(KST) · `[✓ 승인] [↩ 반려]`.
  - `[승인]/[반려]` → 카드 안에서 한 번 더 확인(실행 일감 배정 안내 + 한 줄 메모 선택) → `POST /v1/admin/approvals/:decision_key/decide {decision, note}` → 응답 `note`(도도 광장 TRACE·실행 배정)를 토스트로 보여 주고 서버 정본 목록을 다시 GET. 409(이미 처리)면 새로고침 안내.
  - **관리자 세션이 없으면(401)** 가짜 목록 없이 `관리자 로그인 시 실제 승인 목록이 표시됩니다` + `AIDODO 통합 로그인` 링크만 보여 준다. 실패 시 `승인함을 불러오지 못했습니다 — 사유: …` + `다시 시도`.
  - `승인함 전체 ↗` 링크 → `https://cloud.aidodo.kr/admin/#approvals`.
- **섹션 B · 도도톡 방 중요 이슈 (자동 추출)** — `S.state.rooms` 의 방별 **최근 60개 메시지**에서 키워드 `승인·결재·보류·장애·오류·FAIL·502·계약·단가·환불·발송·미결·긴급·이슈` 매칭 메시지를 방별로 묶어 표시(방마다 최신 3건 + `N건 더 있습니다`). 첫 인사말(`generator:'greet'`)은 제외. 키워드는 노란 마크, 방 묶음 헤더·발언을 누르면 **그 방으로 바로 점프**(`enterRoom`), 뒤로 가기 → `중요` 탭 복귀. `502`·`FAIL` 은 숫자·영문 경계로 매칭.
- **상단 요약 칩**: `승인 대기 N`(비로그인 `–`) · `톡방 이슈 M` · `🔄 전체 새로고침`(관리자 세션 재확인 + 목록 다시 읽기).
- **검증**: `work/dodotalk-qa/qa_important_tab.py local|live` — 390×844 Playwright, 실서버 승인/반려 호출 0(라우트 모의). 38/38 PASS — 하단 4탭 정렬·배지 색(#ef4444)·중요 탭 렌더·비로그인 로그인 안내(가짜 카드 0 · 승인함 GET 0)·톡방 이슈 8건/3방 추출·인사말 제외·방 점프·뒤로 가기 복귀·새로고침·관리자 모의 승인/반려 POST payload·칩·배지 갱신·전환 360/390/412 넘침 0px·콘솔 0·`bitcard1` 0. 스크린샷 `downloads/dodotalk-important-tab-390.png`(목록) · `downloads/dodotalk-important-tab-tabs-390.png`(하단 4탭+배지) · `downloads/dodotalk-important-noadmin-390.png`(비로그인 안내).


## 🧱 폴백 응답 예산 상한(budget_cap_krw) 노출 버그 수정 (2026-12-29 · SW v63)

- **마이도도 v2 1단계 P0-2** — `localReply()` 금액 폴백(같은 파일 `index.html` 의 localReply 안)이 `agent.criteria.budget_cap_krw` 를 읽어 `제 예산 상한은 ○○원` 으로 응답에 노출하던 버그를 제거했다. 내부 예산 상한·승인 한도는 판크 기본기 금지 6 ②(예산·승인 한도·내부 규정)라 폴백 응답에도 내보내지 않는다.
- 서버 쪽(`b2b-aidodo-api` 마이도도 v2 1단계): 도도톡 1:1(direct) 응답은 Panc-Base(공개 정본 + 판크 기본 규칙 + 서버 출력 필터 + 코드 감지 언어 게이트)로 단일화했고, 내부 라이브 컨텍스트(스케줄·승인함·TRACE) 주입은 의장 전용 13명 단톡방(standard)에만 남겼다.
- 검증: `work/dodotalk-qa/qa_localreply_budget_leak.py` (index.html `localReply` 소스에 `budget_cap_krw` 코드 0건 · sw v63).

## 🔒 공개 engine.js 시드 금액 제거 · 미완성 표기 정리 (2026-12-29 · SW v65)

- **보안** — 공개 `engine.js` 의 `SEED.agents[].criteria` 에 있던 `approval_limit_krw` · `budget_cap_krw` · `proposal_krw` · `per_person_cap_krw` 실값을 **전량 `null`** 로 바꿨다(17명 · 36개 값). 필드 이름은 유지하므로 기준 편집 시트·평가 엔진은 그대로 동작하고 금액 항목은 "한도 없음"으로 처리된다.
- **표기** — `<title>` · description · og:title/og:description · `meta.title` 의 미완성 표기를 정식 표기 `도도톡 (DODO Talk) — AIDODO` 로 교체. `PROTO_NOTICE`·SEO 문구·SEED notes·하단 고지·크레딧 라벨의 시연·시제 문구를 "1단계 오픈테스트" 등 정식 문구로 정리.
- 검증: `work/dodotalk-qa/qa_engine_seed_security.py local|live` — 라이브 `curl` `engine.js` 금액 필드 숫자 리터럴 0건 · SEED 17명 4필드 전부 null · 미완성 표기 0건 · `data/*.json` 금지 6개 0건 · 390×844 콘솔 오류 0건.

## 💬 대화 중 협상·정정된 분할 합계 금액 반영 — 비교표·승인 카드 (2026-12-30 · SW v66)

- **제보** (2026-12-30 12:27): "유진서 조율 시나리오를 도도톡에서 테스트했습니다. 대화 조율과 예산 초과 차단은 동작하는데, 협상된 분할 조건이 비교표와 승인 카드 금액에 반영되지 않아 승인 단계까지 못 갔습니다. 합계 93만 원으로 정정했는데 카드가 120만 원으로 남아 예산 초과 판정이 떴습니다."
- **원인**: `engine.js` 의 `parseDirective` 가 메모 속 금액을 **무조건 예산 지시(budget)** 로만 해석했다. 그래서 "합계 93만 원 / 938,400원으로 정정" 도 예산 상한으로만 잡히고, 금액(`planAmount`) 은 유진서 제안 1,200,000원(구 저장소 `proposal_krw`) 그대로 남아 `사람 지시 예산 초과` 판정이 풀리지 않았다. 또 `proposal_krw` 참여자는 비교표에 금액 행이 없었다.
- **수정** (`engine.js` · `index.html`):
  - `parseDirective`: `합계·총액·최종 금액·합의·정정·조정·분할…` 키워드가 있는 금액은 **`total`(합의·정정 합계)** 지시로 구분(`"120만 원 → 93만 원으로 정정"` 이면 마지막 금액). `"예산 100만 원"` 은 기존대로 `budget`(예산 상한).
  - `parseNotes` 신설: 메모 전체에서 **최신 예산 상한(budget_value_krw)** 과 **최신 합의·정정 합계(total_value_krw)** 를 각각 유지. 뒤에 다른 메모를 써도 앞선 예산/합계가 사라지지 않는다.
  - `evaluate(participants, topic, directive, opts)`: `total` 이 있으면 `planAmount` 를 그 금액으로 갱신(`amountSource:'negotiated'`, `negotiated_total_krw`) → 예산 초과 여부·승인 한도·승인 카드 금액(`지출 승인 · ○○원`, `amount_krw`)이 함께 재계산된다. `budget_directive` 초과도 금액 항목 state=`conflict`·비교표 판정 `미결(예산 초과)` 에 반영.
  - 비교표: `proposal_krw` 참여자 행을 **제안 금액/합의 합계** 행으로 표시하고(정정 시 `제안 1,200,000원 → 합의 938,400원`), 단일 견적(offer) 행도 합의 합계로 갱신. 비교표 시트 라벨(`r.amount_label`) 반영.
  - `index.html`: 대화 전송 시 `total` 지시도 재조율 트리거에 포함, `runRoom` 이 `parseNotes` 결과를 `evaluate` 로 전달.
- **보안 유지**: `engine.js` SEED 금액 필드 숫자 리터럴 0건(TRACE-1715 유지) · 하드코딩 금액 리터럴 0건(파싱·상태 갱신만) · 외부 손님 화면 승인 한도 비노출 유지.
- **검증**: `work/dodotalk-qa/qa_negotiated_total.py local|live` 390×844 — **35/35 PASS** (구 저장소 값 재현: 예산 100만 원 → 1,200,000원 미결 차단 → "분할 조건 합계 938,400원으로 정정" → 금액·비교표·승인 카드 938,400원 · 합의 완료 · 승인 버튼 클릭 → 승인됨 AR-TRACE). 기존 `qa_engine_seed_security.py local` **36/36 PASS**. 스크린샷 `downloads/dodotalk-negotiated-amount-before-390.png` · `downloads/dodotalk-negotiated-amount-fix-390.png` · `downloads/dodotalk-negotiated-approval-390.png`.

## 🔁 유진서 협상 금액 ↔ 카드 완전 동기화 (2026-12-30 · SW v67)

- **제보** (2026-12-30 13:20): "유진서 재테스트도 같아요. 협상 조건이 카드 금액에 반영 안 돼요. 대화는 되는데 카드가 안 따라와요."
- **원인**: v66 은 `합계·총액·정정·분할` 키워드가 있는 **사람 메시지**만 봤다. 자연어 `"800개 480원, 1200개 462원"` 은 수량×단가 합계를 계산하지 못하고(오히려 첫 금액을 예산으로 오인), **유진서(AI) 답장**의 `"총 938,400원"` 은 대화 메모에 들어오지 않아 카드 재계산이 아예 돌지 않았다. 여기에 `index.html` 이 `engine.js?v=` 캐시 버스터 없이 `/engine.js` 를 불러 구버전 스크립트가 남을 수 있었다.
- **수정** (`engine.js` · `index.html` · `sw.js`):
  - `extractNegotiation(entries)`: 사람 자연어(수량×단가 쌍 합계·`N원으로 맞춰줘`·`합계 93만 원`)와 **실제 AI 답장**(`총/합계/최종 … N원`) 양쪽에서 최신 합의 합계를 뽑는다.
  - **단일 상태** `room.negotiation` 을 정본으로 `runRoom → evaluate` 의 `planAmount`·비교표·예산 판정·승인 카드가 모두 같은 금액을 읽는다. AI 답장 수신(`finish`/`brAppendReplies`)과 방 열기·재로드(`prepareTalkRoom`/`enterRoom`) 때 즉시 재동기화한다.
  - 금액이 섞여 모호하면 옛 제안 금액을 붙이지 않고 **`최신 금액 확인 필요`** + 후보 **금액 칩**(`data-action="pick-total"`)으로 즉시 확정하게 한다.
  - `index.html`: `/engine.js?v=67` 캐시 버스터 강제 갱신, `APP_SW_VERSION_FALLBACK`·`sw.js` v67.
- **보안/불변 유지**: `engine.js` SEED 금액 필드 숫자 리터럴 0건(TRACE-1715) · 하드코딩 금액 리터럴 0건 · 외부 손님 화면 승인 한도 비노출.
- **검증**: `work/dodotalk-qa/qa_v67_negotiation_sync.py local|live` 390×844 — **43/43 PASS** (구버전 localStorage + `?talk=d2` 실제 화면: 자연어 분할 938,400원 · 93만 원 930,000원 · AI 답장 총 938,400원 · 모호 금액 칩 · 승인 카드 `지출 승인 · 938,400원` · 기존 대화 소급 동기화). 기존 `qa_engine_seed_security.py local` **36/36 PASS**. 캡처 `downloads/dodotalk-v67-sync-390.png`.

## 🔒 관계자 · B2B 전용 잠금 — 일반인·비로그인 노출 차단 (2026-12-30 · SW v68)

- **지시** (2026-12-30 14:32, 이영도 의장): "도도톡은 일반 사람한테 오픈하면 안 돼. 내부 정보야." · "B2B 간 거래일 때만 마이도도가 상담하는 거야."
- **잠금 화면 (`renderGate`)**: 비로그인·일반(비관리자) 방문자가 `/` 를 열면 **`🔒 관계자 · B2B 전용`** 카드만 표시 — 내부 13명 본부장 명단·대화 목록·탭바·사이드바·이영도 시드·도도 광장·승인 한도·☰ 내부 시트 **0글자**.
  - 관계자 = AIDODO 통합로그인 관리자(의장) 세션(`brProbe` → `/v1/account/session` + `/v1/admin/boardroom/meta`, `S.br.available`)일 때만 열린다.
  - `[관계자 로그인]` → 세션 재확인 후 없으면 `https://cloud.aidodo.kr/account/?next=<현재 주소>` 로 이동(로그인 뒤 이 주소로 복귀). 로그아웃 즉시 잠금 화면으로 돌아간다.
  - 잠금 중에는 `renderHome`·`renderRoom`·`renderSheet`·`enterRoom` 이 비관계자에게 내부 화면을 그리지 않고, `open-sheet` 등 내부 동작(`GUEST_BLOCK_ACTIONS`)도 막는다(강제 클릭해도 시트 0).
- **B2B 직통 상담 `?talk=d2` (외부 손님)**: 그 담당자와의 **1:1 상담 창구만** 최소 노출 — 헤드라인 `유진서 본부장과 직접 상담`, 첫 인사, 메시지 입력뿐. **☰ 내부 시트 없음**(다른 12명 본부장·승인 한도·도도 광장·이영도 시드 0글자). 관계자(관리자) 세션이 있을 때만 ☰ 가 붙는다.
  - 없는 상담 코드(`?talk=zzzz`) → 홈 대신 잠금 화면. 비로그인 새로고침은 직전에 연 B2B 상담방(`ext_talk`)만 복원하고 내부 방은 열지 않는다.
- **초대 링크 `?join=CODE`**: 잠금 카드 위에 6자리 입장 시트만 → 입장하면 그 공유 방 하나만(☰ 없음 · `guest_joined`).
- **검색 비공개**: `<meta name="robots" content="noindex,nofollow">` + `<meta name="googlebot" content="noindex,nofollow">` + `robots.txt` Disallow `/`.
- **검증**: `work/dodotalk-qa/qa_v68_locked_gate.py local|live` **47/47 PASS** (비로그인 잠금·`?talk=d2` 손님·`?join=`·관계자 홈·로그아웃·☰ 강제 호출 차단 · 390×844 가로 밀림 0) · `qa_engine_seed_security.py` **36/36** · `qa_v67_negotiation_sync.py` **43/43** · `qa_talk_direct.py` **32/32**. 캡처 `downloads/dodotalk-locked-390.png` · `downloads/dodotalk-talk-d2-guest-390.png`.
- 참고: `qa_engine_seed_security.py`·`qa_v67_negotiation_sync.py`·`qa_talk_direct.py` 는 잠금 게이트 도입에 맞춰 **관리자 세션 목(`/v1/account/session` authenticated+isAdmin, `/v1/admin/boardroom/meta` ok)** 을 라우트 목으로 넣고, `?talk=zzzz` 기대값만 잠금 화면으로 갱신했다(기능 단언은 그대로).

## 🔁 조율 대화 → 비교표 행 → 승인 카드 숫자 완전 동기화 — 유진서(d2)·배은영(d4) (2026-12-30 · SW v69)

- **제보**(2026-12-30 12:23·12:36·12:52 실측 2건 합본): "대화로 조율한 조건이 비교표·승인 카드 숫자로 이어지지 않습니다."
  - 유진서(d2): 택배박스 2,000개 · 총예산 100만 원 · 1차 A사 1,000개×450원=45만 원 · 2차 B사 1,000개×480원(배송비 포함)=48만 원 · 합계 93만 원 → 비교표가 `조건 A/B 모두 제시 견적 없음`, 승인 카드는 옛 `1,200,000원` + 예산 초과.
  - 배은영(d4): 4명·2박3일·2인실 2개·1박 1방 10만 원·총 40만 원 · 체크인 5일 전 1명 취소·3명 → "조율안을 만들 권한이 없다"는 거부, 카드에 대화와 다른 기본값(`1/7 온라인`·`1,800,000원`·`100,000원`).
- **원인**: (1) 대화의 품목·수량·단가·합계/숙박 유지·변경안이 구조로 저장되지 않아 비교표 행이 참여자 기준 행뿐이었다. (2) 예산 지시(`예산 100만 원`)가 의장의 **승인 한도까지 올려** 예산 이내면 승인 카드가 뜨지 않았다. (3) 구버전 `localStorage` 의 옛 시드 기본값(제안 금액·승인 한도·1인당 상한·가능 일정·온라인)이 `migrateSeedV69` 없이 남아 카드·비교표에 떴다.
- **수정** (`engine.js` · `index.html` · `sw.js`):
  - **`parseAgreement`**(= `parsePurchaseAgreement` + `parseLodgingAgreement`) · `extractNegotiation` 이 `agreement` 를 함께 돌려주고, `runRoom → evaluate` 가 같은 구조를 읽는다.
    - 구매 분할: `1차 A사 1,000개×450원=45만 원`, `2차 B사 1,000개×480원(배송비 포함)=48만 원` → 비교표 **품목 행 2개(450,000원 / 480,000원 · 비고 배송비 포함) + 합계 행 930,000원(예산 1,000,000원 이내 · 잔액 70,000원)**.
    - 숙박 변경: `4명·2박3일·2인실 2개·1박 1방 10만 원·총 40만 원 · 체크인 5일 전 · ①유지 ②변경` → **유지안 ①(2인실 1개(2명)+2인실 1개(1명) · 총 400,000원 · 취소료 0원 · 1인당 133,333원)** / **변경안 ②(3인실 1개(3명) · 총 420,000원 · 취소료 120,000원(가정) · 1인당 140,000원)**. 기준이 없는 3인실 1박 요금(2인실 1박 × 1.5 = 15만 원)과 체크인 5일 전 취소료율(30%)은 **`가정`** 으로 명시.
  - **승인 카드**: 예산 이내 합의 합계도 **승인 한도가 미설정(null)인 의장은 `지출 승인 · ○○원` 카드로 올려 [승인]/[반려] 버튼**이 뜬다(승인 한도를 예산으로 올리던 clamp 제거 · 두 시나리오 모두 `승인 한도 미설정 — 합의 합계 … · 예산 1,000,000원 이내(잔액 70,000원)`). 예산 초과면 `예산 초과 +○○원` 항목과 `합의 합계 … 초과` 문구로 정확한 초과액 표시.
  - **기본값 금지**: 일정·장소는 일정 주제이거나 사람이 직접 일정·장소를 지시했을 때만 계산(`schedScope`), 비교표의 참여자 `기준` 행은 일정 주제가 아니면 넣지 않는다. 합의 조건이 없으면 `합의 없음`(verdict `none`). `migrateSeedV69`: 주인이 직접 수정하지 않은 에이전트 기준을 정본 SEED 로 1회 되돌려 옛 시드 금액·날짜를 지운다(수정한 기준은 보존 · `seed_rev=69`).
  - **조율안 계산 권한**: 외부 상담 창구 wire 에 `⑦ 조율안 계산` 규칙(안별 계산표 제시 · 기준 없으면 `가정` · 확정은 사장님·담당자 승인)을 추가하고 상한(960자)에서 잘려도 이 규칙은 남긴다. `localReply` 도 숙박·분할 조율안을 계산표로 답한다. 백엔드(`b2b-aidodo-api` `363275a`): 의장님 세션 `OWNER_BASE_RULES 11. 조율안 계산` + direct 프롬프트에 같은 허용 추가·배포.
  - `engine.js?v=69` 캐시 버스터 · `sw.js` VERSION `dodotalk-v69-negotiation-sync-20261230` · v68 잠금 게이트·v67 협상 동기화·v65 시드 금액 제거 유지.
- **검증**: `work/dodotalk-qa/qa_v69_accept_tests.py local|live` **61/61 PASS** (엔진 + 390×844 UI — 구버전 localStorage 마이그레이션 후 `?talk=d2`·`?talk=d4` 실제 문안 그대로 입력).
  - 캡처: `downloads/dodotalk-v69-yujinseo-390.png` · `downloads/dodotalk-v69-yujinseo-compare-390.png` · `downloads/dodotalk-v69-baeeunyoung-390.png` · `downloads/dodotalk-v69-baeeunyoung-compare-390.png`.
  - 회귀: `qa_v68_locked_gate.py` **47/47** · `qa_v67_negotiation_sync.py` **43/43** · `qa_engine_seed_security.py` **36/36** · `qa_talk_direct.py` **32/32** (v67·v68·시드 보안 QA 의 버전 문자열 단언만 v69 로 갱신, qa_v67 픽스처는 `seed_rev:69`).
