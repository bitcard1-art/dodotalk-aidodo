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
