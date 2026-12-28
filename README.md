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
