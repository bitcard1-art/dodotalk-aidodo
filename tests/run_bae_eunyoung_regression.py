# -*- coding: utf-8 -*-
"""배은영(캄프·CS) 정본 지식 고정 회귀 시험 10문항 + 손님 격리(보안 P0) 실측.

usage: python3 run_bae_eunyoung_regression.py local|live

- 대상: dodotalk.aidodo.kr/?talk=d4 (비로그인 외부 손님 화면) — 브라우저 세션은 로그인 안 함.
- 각 문항: 실제 화면에서 질문을 입력·전송하고 AI 비서 말풍선을 읽어 must / forbid_regex 를 검사.
- 문항 답은 data/baeeunyoung-layers5.json canon_rules 로 고정되어 판크 업스트림 호출 없이 결정론으로 답한다.
- 보안: 브라우저 저장소에 관계자 내부 1:1 방(이전 대화 이력)이 남아 있어도 손님에게 노출되지 않아야 한다.
"""
import os, sys, json, re, threading, functools, http.server

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.libs/ext/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright

MODE = sys.argv[1] if len(sys.argv) > 1 else "local"
ROOT = "/workspace/work/dodotalk-aidodo"
OUT_DIR = os.path.join(ROOT, "tests")
SPEC = json.load(open(os.path.join(OUT_DIR, "bae-eunyoung-regression.json"), encoding="utf-8"))
CHROME = "/workspace/tools/chrome-headless-shell-linux64/chrome-headless-shell"
TINY_GIF = bytes.fromhex("47494638396101000100800000000000ffffff21f90401000000002c00000000010001000002024401003b")

if MODE == "local":
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = "http://127.0.0.1:%d" % httpd.server_address[1]
else:
    BASE = "https://dodotalk.aidodo.kr"

results = []
def check(name, ok, detail=""):
    results.append({"name": name, "ok": bool(ok), "detail": str(detail)[:800]})
    print(("PASS " if ok else "FAIL ") + name + (" | " + str(detail)[:260] if detail != "" else ""))


def build_staff_state():
    """관계자가 쓰던 브라우저 저장소 재현 — 내부 1:1 방(d4)에 이전 대화 이력이 남아 있는 상태."""
    agents = [
        {"internal_agent_id": "ia_yeongdo_lee", "panc_card_id": "cmvv6c7eb009jnbb2hehlkf2u", "owner_name": "이영도", "owner_title": "케이알시스 의장", "organization": "주식회사 케이알시스", "card_text": "의장", "role_summary": "의장", "group": "seed", "is_self": True, "card_verified": True, "binding_status": "verified_1to1", "criteria": {"role": "의장", "allowed_dates": [], "preferred_place": "", "forbidden": [], "notes": ""}},
        {"internal_agent_id": "ia_d4", "panc_card_id": "cmxof91sm00bkds6z0x65ytl7", "panc_card_url": "https://panc.krsys.net/c/cmxof91sm00bkds6z0x65ytl7", "owner_name": "배은영", "owner_title": "KAMF 매장·소상공인 본부장 (22년 차)", "organization": "AIDODO KAMF·소상공인 본부", "card_text": "배은영", "role_summary": "본부장", "group": "boardroom", "d_code": "d4", "card_verified": True, "binding_status": "verified_1to1", "criteria": {"role": "본부장", "allowed_dates": [], "preferred_place": "", "forbidden": [], "notes": ""}},
        {"internal_agent_id": "ia_d1", "panc_card_id": "cmxodpv39001cds6zdq51phbe", "owner_name": "고도희", "owner_title": "총괄 대표", "organization": "AIDODO", "card_text": "고도희", "role_summary": "대표", "group": "boardroom", "d_code": "d1", "card_verified": True, "binding_status": "verified_1to1", "criteria": {"role": "대표", "allowed_dates": [], "preferred_place": "", "forbidden": [], "notes": ""}},
    ]
    def room(rid, title, ids, texts, ts):
        msgs = []
        for i, t in enumerate(texts):
            who = t.split(":", 1)[1] if ":" in t else t
            is_agent = t.startswith("A:")
            msgs.append({"id": "msg_%s_%d" % (rid, i + 1), "seq": i + 1, "speaker_kind": "agent" if is_agent else "human",
                         "agent_id": ("ia_d4" if "d4" in rid else ("ia_d1" if "d1" in rid else None)) if is_agent else None,
                         "badge": "상대 내부 AI" if is_agent else "사람",
                         "owner_name": ("배은영" if "d4" in rid else ("고도희" if "d1" in rid else "이영도")),
                         "text": who, "context_digest": None, "generator": "seed" if is_agent else None, "created_at": ts})
        return {"room_id": rid, "case_id": "CASE-QA0001", "topic": title, "kind": None, "participant_ids": ids, "preset_id": None, "preset_label": None,
                "status": "none", "run_seq": 1, "criteria_snapshot": {}, "pinned": 0, "created_by": "이영도", "created_at": ts, "updated_at": ts,
                "summary": None, "approvals": [], "notes": [], "msg_seq": len(texts), "chat_v": 2, "messages": msgs}
    return {"v": 1, "chat_v": 2, "seed_rev": 69, "agents": agents, "trace_seq": 0, "criteria_history": [],
            "rooms": [room("room_d4_internal", "이영도 ↔ 배은영 1:1 도도톡방", ["ia_yeongdo_lee", "ia_d4"], ["A:안녕하세요 배은영입니다", "내부비밀메시지-123"], "2026-12-30 10:00"),
                      room("room_d1_internal", "이영도 ↔ 고도희 1:1 도도톡방", ["ia_yeongdo_lee", "ia_d1"], ["A:안녕하세요 고도희입니다", "다른방비밀-456"], "2026-12-30 11:00")]}


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--disable-dev-shm-usage"])

    # ---------- 1) 비로그인 손님 ?talk=d4 — 실제 응답 10문항 ----------
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="ko-KR", is_mobile=True, has_touch=True)
    # 비로그인 세션(실서버 응답 그대로) — 프록시 없이 라이브 API 사용. 아바타만 차단.
    ctx.route("https://panc.krsys.net/**", lambda route, req: route.fulfill(status=200, headers={"Content-Type": "image/gif", "Access-Control-Allow-Origin": "*"}, body=TINY_GIF) if "/avatar" in req.url else route.abort())
    pg = ctx.new_page()
    ask_calls = []
    pg.on("request", lambda r: ask_calls.append(r.post_data or "") if "/v1/pro/panc/ask" in r.url else None)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(BASE + "/?talk=d4&qa_reg=bae", wait_until="domcontentloaded")
    pg.wait_for_selector(".chat-timeline", timeout=25000)
    pg.wait_for_timeout(1200)
    title = pg.locator(".room-title").inner_text().strip() if pg.locator(".room-title").count() else ""
    check("S0 ?talk=d4 손님 화면 열림(배은영 본부장과 직접 상담)", title == "배은영 본부장과 직접 상담", title)

    for item in SPEC["questions"]:
        before = pg.evaluate("() => document.querySelectorAll('#timeline .msg').length")
        qq = item["q"].replace("{PERSONAL_EMAIL}", ("bitcard" + "1@" + "gmail.com"))
        pg.fill("#noteInput", qq)
        pg.click("[data-action='send-note']")
        try:
            pg.wait_for_function("(m) => { const t = document.getElementById('timeline'); return t && t.innerText.indexOf(m) >= 0; }", arg=item["must"][0], timeout=8000)
        except Exception:
            pass
        pg.wait_for_timeout(350)
        after = pg.evaluate("() => document.querySelectorAll('#timeline .msg').length")
        reply = ""
        try:
            reply = pg.evaluate("() => { const els = document.querySelectorAll('#timeline .msg'); const el = els[els.length - 1]; return el ? el.innerText : ''; }")
        except Exception:
            pass
        ok_must = all(m in reply for m in item["must"])
        bad = []
        for rx in item.get("forbid_regex", []):
            try:
                if re.search(rx, reply): bad.append(rx)
            except Exception:
                pass
        bad_common = [w for w in SPEC.get("common_forbid", []) if w in reply]
        ok = ok_must and not bad and not bad_common and after > before
        check("%s %s" % (item["id"], item["topic"]), ok,
              {"q": item["q"], "reply": reply.replace("\n", " ")[:260], "missing_must": [m for m in item["must"] if m not in reply],
               "forbid_hit": bad, "common_forbid": bad_common, "bubbles": after - before})
    check("PANC 업스트림 호출 0회(10문항 전부 정본 캐논 답변)", len(ask_calls) == 0, {"ask_calls": len(ask_calls)})
    check("손님 화면 콘솔·페이지 오류 0", len(errs) == 0, errs[:3])
    ctx.close()

    # ---------- 2) 보안: 관계자 이력이 남은 브라우저 + 손님 ?talk=d4 ----------
    ctx2 = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="ko-KR", is_mobile=True, has_touch=True)
    ctx2.route("https://panc.krsys.net/**", lambda route, req: route.fulfill(status=200, headers={"Content-Type": "image/gif", "Access-Control-Allow-Origin": "*"}, body=TINY_GIF) if "/avatar" in req.url else route.abort())
    pg2 = ctx2.new_page()
    pg2.goto(BASE + "/robots.txt?qa_reg=seed", wait_until="domcontentloaded")
    pg2.evaluate("(s) => localStorage.setItem('aidodo_collab_room_v1', s)", json.dumps(build_staff_state(), ensure_ascii=False))
    pg2.goto(BASE + "/?talk=d4&qa_reg=leak", wait_until="domcontentloaded")
    pg2.wait_for_selector(".chat-timeline", timeout=25000)
    pg2.wait_for_timeout(900)
    body2 = pg2.inner_text("body")
    check("S1 손님 ?talk=d4 — 관계자 이전 대화 이력(내부비밀메시지-123) 0 노출", "내부비밀메시지-123" not in body2, "내부비밀메시지-123" in body2)
    check("S2 손님 ?talk=d4 — 다른 방 대화(다른방비밀-456)·다른 본부장 0 노출", ("다른방비밀-456" not in body2) and ("고도희" not in body2), [w for w in ["다른방비밀-456", "고도희", "유진서", "이동수", "이영도"] if w in body2])
    check("S3 손님 ?talk=d4 — ☰ 내부 메뉴·탭바 0", pg2.locator(".menu-icon").count() == 0 and pg2.locator(".tabbar").count() == 0, {"menu": pg2.locator(".menu-icon").count(), "tab": pg2.locator(".tabbar").count()})
    st2 = pg2.evaluate("() => JSON.parse(localStorage.getItem('aidodo_collab_room_v1') || '{}')")
    gt = [r for r in st2.get("rooms", []) if r.get("guest_talk")]
    check("S4 손님 전용 상담방(guest_talk) 생성·기존 내부 방 ext_talk 로 변조 안 함",
          len(gt) == 1 and not any(r.get("room_id") == "room_d4_internal" and r.get("ext_talk") for r in st2.get("rooms", [])),
          {"guest_talk": len(gt), "rooms": [r.get("room_id") for r in st2.get("rooms", [])]})
    ctx2.close()

    # ---------- 3) 보안: 새 손님 브라우저 저장소에 내부 기본 방(1단계 시드) 0 ----------
    ctx3 = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
    ctx3.route("https://panc.krsys.net/**", lambda route, req: route.abort())
    pg3 = ctx3.new_page()
    pg3.goto(BASE + "/?talk=d4&qa_reg=fresh", wait_until="domcontentloaded")
    pg3.wait_for_selector(".chat-timeline", timeout=25000)
    pg3.wait_for_timeout(600)
    st3 = pg3.evaluate("() => JSON.parse(localStorage.getItem('aidodo_collab_room_v1') || '{}')")
    check("S5 새 손님 저장소 방 1개(상담방만) · 내부 기본 방 0",
          len(st3.get("rooms", [])) == 1 and bool(st3["rooms"][0].get("guest_talk")),
          [{"id": r.get("room_id"), "topic": r.get("topic"), "guest_talk": r.get("guest_talk")} for r in st3.get("rooms", [])])
    ctx3.close()

    # ---------- 4) 정본 주입(와이어) + 금지 답장 가드 ----------
    ctx4 = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
    cors = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Headers": "Content-Type, Accept, X-Admin-Key, X-Dodotalk-Token, X-Dodotalk-Tokens",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Content-Type": "application/json; charset=utf-8"}
    cap = {"wire": None}
    def handle4(route, request):
        u = request.url
        if request.method == "OPTIONS":
            return route.fulfill(status=204, headers=cors, body="")
        if "/v1/pro/panc/ask" in u:
            cap["wire"] = request.post_data or ""
            # 금지 패턴(건강보험 7번)을 일부러 돌려 가드가 차단하는지 본다
            return route.fulfill(status=200, headers=cors, body=json.dumps({"ok": True, "reply": "건강보험 외국어 상담은 7번으로 전화하시면 됩니다.", "replySource": "panc"}, ensure_ascii=False))
        if "/v1/account/session" in u:
            return route.fulfill(status=200, headers=cors, body=json.dumps({"ok": True, "authenticated": False}))
        return route.fulfill(status=200, headers=cors, body=json.dumps({"ok": True}))
    ctx4.route("https://api.aidodo.kr/**", handle4)
    ctx4.route("https://panc.krsys.net/**", lambda route, req: route.abort())
    pg4 = ctx4.new_page()
    pg4.goto(BASE + "/?talk=d4&qa_reg=wire", wait_until="domcontentloaded")
    pg4.wait_for_selector(".chat-timeline", timeout=25000)
    pg4.wait_for_timeout(700)
    pg4.fill("#noteInput", "우리 가게 사진 등록은 어떻게 하나요?")
    pg4.click("[data-action='send-note']")
    try:
        pg4.wait_for_function("() => { const t = document.getElementById('timeline'); return t && t.innerText.indexOf('확인이 필요합니다') >= 0; }", timeout=8000)
    except Exception:
        pass
    pg4.wait_for_timeout(300)
    wire = cap["wire"] or ""
    try:
        msg = json.loads(wire).get("message", "") if wire else ""
    except Exception:
        msg = ""
    check("W1 판크 위어에 배은영 정본 사실 주입(건강보험 6번·법인세 2-6-1·비수탁·38개국) · 1000자 이내",
          bool(msg) and len(msg) <= 1000 and all(k in msg for k in ["1577-1000", "외국어 6번", "2-6-1", "비수탁", "38개국"]),
          {"len": len(msg), "head": msg[:120]})
    pe = ("bitcard" + "1@" + "gmail.com")
    check("W2 판크 위어에 개인 이메일 0건", (pe not in msg.lower()) and ("bitcard1" not in msg.lower()), pe in msg.lower())
    last4 = pg4.evaluate("() => { const els = document.querySelectorAll('#timeline .msg'); const el = els[els.length - 1]; return el ? el.innerText : ''; }")
    check("W3 판크 AI 금지 답장('건강보험 7번') → 가드가 '확인이 필요합니다'로 차단", ("확인이 필요합니다" in last4) and ("7번" not in last4), last4.replace("\n", " ")[:180])
    ctx4.close()
    b.close()

passed = sum(1 for r in results if r["ok"])
summary = {"mode": MODE, "ok": passed == len(results), "pass": passed, "total": len(results), "results": results}
with open(os.path.join(OUT_DIR, "bae-eunyoung-regression-%s-result.json" % MODE), "w", encoding="utf-8") as f:
    json.dump(summary, f, ensure_ascii=False, indent=2)
print("SUMMARY %s pass %d/%d" % (MODE, passed, len(results)))
sys.exit(0 if passed == len(results) else 1)
