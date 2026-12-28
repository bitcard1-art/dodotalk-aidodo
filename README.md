# dodotalk-aidodo — 도도톡 (DODO Talk) 독립 도메인 PWA

- 라이브: https://dodotalk.aidodo.kr/
- 저장소: `bitcard1-art/dodotalk-aidodo` (public · GitHub Pages, `main` 루트)
- CNAME: `dodotalk.aidodo.kr` → `bitcard1-art.github.io`
- 정본: `index.html` + `engine.js` (도도톡 = DODO Talk, 판크 명함 1장 = 전용 내부 AI 1개 1:1)
- PWA: `manifest.json` (name `도도톡 (DODO Talk)`, short_name `도도톡`, start_url `/`, scope `/`, display `standalone`), 아이콘 `assets/aidodo-favicon-192.png`·`512.png`, `sw.js`
- 검색 비공개: `<meta name="robots" content="noindex, nofollow">` + `robots.txt` Disallow `/`
- 이전 주소: `aidodo.kr/room/` → 301 없이 JS 리다이렉트로 이 주소로 이동(쿼리·해시 유지)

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
