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
- **하단 탭 3개**: `친구` | `채팅` | `판크`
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
