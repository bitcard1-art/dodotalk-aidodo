# -*- coding: utf-8 -*-
"""도도톡 v72 — 배은영(d4) '도리' 오안내 0건 · 한국어 답변 보장 · guest_talk 격리 유지 실측.

usage: python3 run_bae_v72_guard.py local|live

- V1: 비로그인 ?talk=d4 화면 전체 텍스트에 '도리' 0건 + 배은영 표시 + guest_talk 방 1개(격리 유지)
- V2~V6: 한국어 5문항(건보 외국어·법인세·비수탁·법원 벌금·자유 질문 1개) — 전부 한국어 답변(한글 우세) + '도리' 0 + 정본 사실 일치
- G1: 판크 AI가 '도리'로 안내하는 답장 → 가드가 '확인이 필요합니다'로 차단(한국어)
- G2: 판크 AI가 영어로 답장 → '한국어로만 답해 주세요'를 붙여 한 번 더 묻고 한국어 답변으로 회복
- G3: 재질문도 영어면 → 한국어 폴백 안내(무한 재시도 없음, 2회 호출)
- L1: 라이브 파일에 도리/개인 이메일 0건
"""
import os, sys, json, re, threading, functools, http.server, urllib.request

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs/ext/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

MODE = sys.argv[1] if len(sys.argv) > 1 else "local"
ROOT = "/workspace/work/dodotalk-aidodo"
OUT_DIR = os.path.join(ROOT, "tests")
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
TINY_GIF = bytes.fromhex("47494638396101000100800000000000ffffff21f90401000000002c00000000010001000002024401003b")
PERSONAL_EMAIL = "bitcard" + "1@" + "gmail.com"
DORI = "\ub3c4\ub9ac"

if MODE == "local":
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = "http://127.0.0.1:%d" % httpd.server_address[1]
else:
    BASE = "https://dodotalk.aidodo.kr"

results = []
def check(name, ok, detail=""):
    results.append({"name": name, "ok": bool(ok), "detail": str(detail)[:900]})
    print(("PASS " if ok else "FAIL ") + name + (" | " + str(detail)[:240] if detail != "" else ""))

def ko_rank(s):
    ko = len(re.findall(r"[가-힣]", s or ""))
    la = len(re.findall(r"[A-Za-z]", s or ""))
    return ko, la

def is_korean_answer(s):
    ko, la = ko_rank(s)
    return ko >= 4 and ko * 2 >= la

def last_bubble(pg):
    return pg.evaluate("() => { const els = document.querySelectorAll('#timeline .msg'); const el = els[els.length - 1]; return el ? el.innerText : ''; }")

def ask(pg, q, wait_ms=9000):
    before = pg.evaluate("() => document.querySelectorAll('#timeline .msg').length")
    pg.fill("#noteInput", q)
    pg.click("[data-action='send-note']")
    pg.wait_for_timeout(wait_ms)
    after = pg.evaluate("() => document.querySelectorAll('#timeline .msg').length")
    return before, after, last_bubble(pg)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--disable-dev-shm-usage"])

    # ---------- V1~V6: 비로그인 손님 ?talk=d4 실화면 ----------
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="ko-KR", is_mobile=True, has_touch=True)
    ctx.route("https://panc.krsys.net/**", lambda route, req: route.fulfill(status=200, headers={"Content-Type": "image/gif", "Access-Control-Allow-Origin": "*"}, body=TINY_GIF) if "/avatar" in req.url else route.abort())
    pg = ctx.new_page()
    ask_calls = []
    pg.on("request", lambda r: ask_calls.append(r.post_data or "") if "/v1/pro/panc/ask" in r.url else None)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(BASE + "/?talk=d4&qa_v72=1", wait_until="domcontentloaded")
    pg.wait_for_selector(".chat-timeline", timeout=25000)
    pg.wait_for_timeout(1500)
    body = pg.inner_text("body")
    title = pg.locator(".room-title").inner_text().strip() if pg.locator(".room-title").count() else ""
    html = pg.content()
    check("V1 비로그인 ?talk=d4 — 화면·DOM 전체 '도리' 0건 (본문 %d·HTML %d)" % (body.count(DORI), html.count(DORI)),
          body.count(DORI) == 0 and html.count(DORI) == 0 and "배은영" in body and DORI not in title,
          {"title": title, "dori_body": body.count(DORI), "dori_html": html.count(DORI)})
    st = pg.evaluate("() => JSON.parse(localStorage.getItem('aidodo_collab_room_v1') || '{}')")
    rooms = st.get("rooms", [])
    check("V1b guest_talk 격리 유지 — 손님 방 1개(guest_talk)만 · 내부 기본 방 0",
          len(rooms) == 1 and bool(rooms[0].get("guest_talk")) and rooms[0].get("topic") == "배은영 본부장과 직접 상담",
          [{"id": r.get("room_id"), "topic": r.get("topic"), "guest_talk": r.get("guest_talk")} for r in rooms])

    qs = [
        ("V2", "건강보험 외국어 상담은 몇 번이에요?", ["6번", "033-811-2000"], ["7번"]),
        ("V3", "국세청 126에서 법인세 신고는 몇 번이에요?", ["2-6-1", "2-5는 근로·자녀장려금"], []),
        ("V4", "캄프가 세금을 대신 납부해 주나요?", ["비수탁"], []),
        ("V5", "법원 벌금을 1588-9100으로 내면 되나요?", ["중단", "1301"], []),
    ]
    for qid, q, must, forbid in qs:
        before, after, reply = ask(pg, q, 800)
        ok = after > before and all(m in reply for m in must) and is_korean_answer(reply) and DORI not in reply \
             and all(not re.search(rx, reply) for rx in forbid)
        check("%s 한국어 질문 → 한국어 답변 + 정본 일치 — %s" % (qid, q[:24]), ok,
              {"reply": reply.replace("\n", " ")[:220], "ko_en": ko_rank(reply), "dori": DORI in reply})

    # 자유 질문 1개 — 판크 업스트림 호출 경로(한국어 보장)
    before, after, reply = ask(pg, "캄프 매장 등록은 어떻게 하나요?", 14000)
    check("V6 자유 질문(판크 업스트림) — 한국어 답변 · '도리' 0건",
          after > before and is_korean_answer(reply) and DORI not in reply,
          {"reply": reply.replace("\n", " ")[:240], "ko_en": ko_rank(reply), "ask_calls": len(ask_calls)})
    check("V7 손님 화면 콘솔·페이지 오류 0", len(errs) == 0, errs[:3])
    if MODE == "live":
        os.makedirs("/workspace/downloads", exist_ok=True)
        pg.screenshot(path="/workspace/downloads/dodotalk-v72-bae-fix-390.png")
    ctx.close()

    # ---------- G1~G3: 판크 응답 가드(도리 차단 · 영어→한국어 회복 · 폴백) ----------
    cors = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Headers": "Content-Type, Accept, X-Admin-Key, X-Dodotalk-Token, X-Dodotalk-Tokens",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Content-Type": "application/json; charset=utf-8"}

    def guard_ctx(scenario):
        c = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
        state = {"calls": []}

        def handle(route, request):
            u = request.url
            if request.method == "OPTIONS":
                return route.fulfill(status=204, headers=cors, body="")
            if "/v1/pro/panc/ask" in u:
                try:
                    data = json.loads(request.post_data or "{}")
                except Exception:
                    data = {}
                msg = data.get("message", "")
                state["calls"].append(msg)
                if scenario == "dori":
                    rep = "안녕하세요, AIDODO 도리입니다. 자세한 문의는 도리에게 해 주세요."
                elif scenario == "english_once":
                    rep = "Hello! KAMF store registration is free. Please visit kamf.aidodo.kr and sign in as the owner." if len(state["calls"]) == 1 else "네, 캄프 매장 등록은 kamf.aidodo.kr에서 사장님 계정으로 로그인해 직접 하실 수 있어요."
                else:  # english_always
                    rep = "Hello! KAMF store registration is free. Please visit kamf.aidodo.kr."
                return route.fulfill(status=200, headers=cors, body=json.dumps({"ok": True, "reply": rep, "replySource": "panc"}, ensure_ascii=False))
            if "/v1/account/session" in u:
                return route.fulfill(status=200, headers=cors, body=json.dumps({"ok": True, "authenticated": False}))
            return route.fulfill(status=200, headers=cors, body=json.dumps({"ok": True}))
        c.route("https://api.aidodo.kr/**", handle)
        c.route("https://panc.krsys.net/**", lambda route, req: route.abort())
        return c, state

    c1, s1 = guard_ctx("dori")
    p1 = c1.new_page()
    p1.goto(BASE + "/?talk=d4&qa_v72=dori", wait_until="domcontentloaded")
    p1.wait_for_selector(".chat-timeline", timeout=25000)
    p1.wait_for_timeout(600)
    _, _, r1 = ask(p1, "우리 가게 홍보는 어떻게 하나요?", 2500)
    check("G1 판크 답장이 '도리'로 안내 → 가드가 '확인이 필요합니다'로 차단(한국어·도리 0)",
          ("확인이 필요합니다" in r1) and (DORI not in r1) and is_korean_answer(r1), r1.replace("\n", " ")[:200])
    c1.close()

    c2, s2 = guard_ctx("english_once")
    p2 = c2.new_page()
    p2.goto(BASE + "/?talk=d4&qa_v72=en1", wait_until="domcontentloaded")
    p2.wait_for_selector(".chat-timeline", timeout=25000)
    p2.wait_for_timeout(600)
    _, _, r2 = ask(p2, "매장 등록은 어떻게 하나요?", 4000)
    retry_ok = len(s2["calls"]) == 2 and "한국어로만 답해 주세요" in s2["calls"][1]
    check("G2 영어 답장 → '한국어로만 답해 주세요' 붙여 1회 재질문 → 한국어 답변 회복",
          retry_ok and is_korean_answer(r2) and ("캄프 매장 등록" in r2),
          {"calls": len(s2["calls"]), "retry_msg_tail": s2["calls"][-1][-80:] if s2["calls"] else "", "reply": r2.replace("\n", " ")[:180]})
    c2.close()

    c3, s3 = guard_ctx("english_always")
    p3 = c3.new_page()
    p3.goto(BASE + "/?talk=d4&qa_v72=en2", wait_until="domcontentloaded")
    p3.wait_for_selector(".chat-timeline", timeout=25000)
    p3.wait_for_timeout(600)
    _, _, r3 = ask(p3, "매장 등록은 어떻게 하나요?", 5000)
    check("G3 재질문도 영어 → 한국어 폴백 안내(호출 2회에서 멈춤 · 무한 재시도 없음)",
          len(s3["calls"]) == 2 and is_korean_answer(r3) and ("한국어로" in r3),
          {"calls": len(s3["calls"]), "reply": r3.replace("\n", " ")[:180]})
    c3.close()

    b.close()

# ---------- L1: 라이브 파일 정적 점검 ----------
if MODE == "live":
    bad = []
    for path in ["/", "/sw.js", "/engine.js", "/data/baeeunyoung-layers5.json", "/data/yujinseo-layers5.json", "/data/leedongsu-layers5.json"]:
        try:
            req = urllib.request.Request(BASE + path, headers={"User-Agent": "dodotalk-v72-verify/1.0"})
            txt = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
            if DORI in txt:
                bad.append((path, "dori"))
            if PERSONAL_EMAIL in txt.lower() or "bitcard1" in txt.lower():
                bad.append((path, "personal_email"))
        except Exception as e:
            bad.append((path, "ERR " + str(e)[:60]))
    sw = urllib.request.urlopen(urllib.request.Request(BASE + "/sw.js", headers={"User-Agent": "dodotalk-v72-verify/1.0"}), timeout=20).read().decode("utf-8", "ignore")
    check("L1 라이브 정적 파일 '도리'·개인 이메일 0건 · sw.js v72",
          not bad and ("dodotalk-v72" in sw), {"bad": bad, "sw_v72": "dodotalk-v72" in sw})

passed = sum(1 for r in results if r["ok"])
summary = {"mode": MODE, "ok": passed == len(results), "pass": passed, "total": len(results), "results": results}
with open(os.path.join(OUT_DIR, "bae-v72-guard-%s-result.json" % MODE), "w", encoding="utf-8") as f:
    json.dump(summary, f, ensure_ascii=False, indent=2)
print("SUMMARY %s pass %d/%d" % (MODE, passed, len(results)))
sys.exit(0 if passed == len(results) else 1)
