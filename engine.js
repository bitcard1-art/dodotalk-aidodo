/* AI 협업방 — 결정론 조율 엔진 (브라우저용 · engine.py 포팅)
 *
 * 원칙
 *  · 판크 명함 1장 ↔ 전용 내부 AI 1개(1:1 논리 바인딩). 각 내부 AI는 자기 주인의 기준(criteria)만 들고 방에 들어온다.
 *  · 엔진은 기준을 읽어 "일정·장소·금액·승인 필요·충돌"을 규칙으로 계산한다(결정론 · 브라우저 내 계산).
 *  · 합의 카드는 사전 조율 기록이며 계약·발주가 아니다. 기준 초과는 반드시 주인 승인으로 올린다.
 *  · 외부 호출·유료 API 0회. 브라우저 안에서만 계산하고 저장은 localStorage에만 한다.
 */
(function (global) {
  'use strict';

  var SEED = { agents: [{"internal_agent_id":"ia_yeongdo_lee","panc_card_id":"cmvv6c7eb009jnbb2hehlkf2u","panc_card_url":"https://panc.krsys.net/c/cmvv6c7eb009jnbb2hehlkf2u","owner_name":"이영도","owner_title":"케이알시스 의장","organization":"주식회사 케이알시스","card_text":"케이알시스  · 의장","role_summary":"의장 · 최종 승인자","group":"seed","d_code":null,"is_self":true,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"의장 · 최종 승인자","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-09","2027-01-15"],"preferred_place":"온라인 화상·광명","forbidden":["일요일","해외 출장","성사 0건 과장"],"notes":"1~3월 오픈테스트 무료 원칙 — 유료 전환은 별도 승인","proposal_krw":null,"offer":{"item":"AX 경영진단 60분 특강","price_krw":1500000,"unit":"총액","vat_included":false,"valid_until":"2027-03-31","lead_time":"예약 후 2주","condition":"정가 200만 원 → 150만 원(VAT 별도)","keywords":["특강","경영진단","axc","교육","진단"],"venue":false}}},{"internal_agent_id":"ia_d1","panc_card_id":"cmxodpv39001cds6zdq51phbe","panc_card_url":"https://panc.krsys.net/c/cmxodpv39001cds6zdq51phbe","owner_name":"고도희","owner_title":"AIDODO AI 아웃소싱 총괄 대표","organization":"AIDODO AI 아웃소싱","card_text":"고도희 · AIDODO AI 아웃소싱 총괄 대표","role_summary":"AI 아웃소싱 총괄 대표 · 실행 책임","group":"boardroom","d_code":"d1","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"AI 아웃소싱 총괄 대표 · 실행 책임","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-08","2027-01-14"],"preferred_place":"온라인 화상·광명","forbidden":["몰래 자동 가입","대리 명함 생성"],"notes":"1~3월 오픈테스트 무료 · 베테랑 상담원 10명 · PPR 기록","proposal_krw":null,"offer":{"item":"AI BPO 2주 파일럿 (2주×4건)","price_krw":3960000,"unit":"총액","vat_included":false,"valid_until":"2027-03-31","lead_time":"착수 후 2주","condition":"파일럿 종료 후 본계약 별도","keywords":["오픈테스트","bpo","파일럿","콜센터","아웃소싱","상담"],"venue":false}}},{"internal_agent_id":"ia_leedongsu","panc_card_id":"cmvuqlmrt001ktzq5hue8ncpr","panc_card_url":"https://panc.krsys.net/c/cmvuqlmrt001ktzq5hue8ncpr","owner_name":"이동수","owner_title":"케이알시스 전략영업본부 본부장/이사","organization":"(주)케이알시스","card_text":"이동수 · 전략영업본부 본부장/이사","role_summary":"전략영업본부 본부장/이사","layers5_url":"data/leedongsu-layers5.json","layers5_schema":"leedongsu.layers5.v1","layers5_layers":["1_identity_layer","2_criteria_layer","3_execution_layer","4_learning_layer","5_governance_layer"],"group":"seed","d_code":null,"is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"전략영업본부 본부장/이사","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-15","2027-01-16"],"preferred_place":"광명·가산","forbidden":["평일 낮","당일 이동"],"notes":"1월 첫 주 결산·영업마감","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_hwangkyeonghyeon","panc_card_id":null,"panc_card_url":null,"owner_name":"황경현","owner_title":"서울식당 사장 (전북 익산)","organization":"서울식당","card_text":"서울식당 · 사장 (판크 공개 명함 미확인 · 테스트 시드)","role_summary":"서울식당 사장 · 장소·식사 후보","group":"seed","d_code":null,"is_self":false,"card_verified":false,"binding_status":"test_seed_unverified","criteria":{"role":"서울식당 사장 · 장소·식사 후보","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-09","2027-01-15","2027-01-16"],"preferred_place":"익산·서울식당","forbidden":["일요일","14:00~17:00 브레이크"],"notes":"단체석·루프탑 있음, 주차 없음 · 월~토 10:30~22:00 · 일요일 휴무","proposal_krw":null,"offer":{"item":"단체 모임 상차림 (생삼겹살·생목살)","price_krw":13000,"unit":"1인당","vat_included":true,"valid_until":"2027-02-28","lead_time":"3일 전 예약","condition":"단체석·루프탑 / 주차 없음 / 일요일 휴무","keywords":["모임","신년","회식","상차림","식사","장소","예약"],"venue":true,"venue_name":"서울식당(익산)","venue_tokens":["서울식당","익산"]}}},{"internal_agent_id":"ia_mabeomseok","panc_card_id":"cmy42h09z14adgvxjd7yjhssa","panc_card_url":"https://panc.krsys.net/c/cmy42h09z14adgvxjd7yjhssa","owner_name":"마범석","owner_title":"디자인웍스 대표 (인테리어 30년)","organization":"디자인웍스","card_text":"디자인웍스 · 대표","role_summary":"디자인웍스 대표 · 인테리어 30년","group":"seed","d_code":null,"is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"디자인웍스 대표 · 인테리어 30년","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-16"],"preferred_place":"익산·광명","forbidden":["평일","당일 이동"],"notes":"1월 15일까지 현장 마감","proposal_krw":null,"offer":{"item":"사무실 인테리어 30평","price_krw":18000000,"unit":"총액","vat_included":false,"valid_until":"2027-01-31","lead_time":"착공 후 45일","condition":"계약금 30% · 잔금 준공 후","keywords":["인테리어","리모델링","시공","사무실","견적"],"venue":false}}},{"internal_agent_id":"ia_d2","panc_card_id":"cmxof3c51009uds6z7w5ejdz4","panc_card_url":"https://panc.krsys.net/c/cmxof3c51009uds6z7w5ejdz4","owner_name":"유진서","owner_title":"B2B 글로벌 소싱 본부장 (27년 차)","organization":"AIDODO B2B 글로벌 소싱 본부","card_text":"유진서 · B2B 글로벌 소싱 본부장 (27년 차)","role_summary":"B2B 글로벌 소싱 본부장 (27년 차)","group":"boardroom","d_code":"d2","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"B2B 글로벌 소싱 본부장 (27년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-12"],"preferred_place":"온라인 화상","forbidden":["성사 0건 과장","대리 명함 생성"],"notes":"B2B 글로벌 소싱 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d3","panc_card_id":"cmxof678i00azds6zze3tceve","panc_card_url":"https://panc.krsys.net/c/cmxof678i00azds6zze3tceve","owner_name":"차수빈","owner_title":"AX 경영진단·클라우드 본부장 (24년 차)","organization":"AIDODO AX·클라우드 본부","card_text":"차수빈 · AX 경영진단·클라우드 본부장 (24년 차)","role_summary":"AX 경영진단·클라우드 본부장 (24년 차)","group":"boardroom","d_code":"d3","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"AX 경영진단·클라우드 본부장 (24년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-14"],"preferred_place":"온라인 화상","forbidden":["성사 0건 과장"],"notes":"AX 경영진단·클라우드 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d4","panc_card_id":"cmxof91sm00bkds6z0x65ytl7","panc_card_url":"https://panc.krsys.net/c/cmxof91sm00bkds6z0x65ytl7","owner_name":"배은영","owner_title":"KAMF 매장·소상공인 본부장 (22년 차)","organization":"AIDODO KAMF·소상공인 본부","card_text":"배은영 · KAMF 매장·소상공인 본부장 (22년 차)","role_summary":"KAMF 매장·소상공인 본부장 (22년 차)","group":"boardroom","d_code":"d4","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"KAMF 매장·소상공인 본부장 (22년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-08"],"preferred_place":"온라인 화상","forbidden":["몰래 자동 가입"],"notes":"KAMF 매장·소상공인 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d5","panc_card_id":"cmxofc2na00c3ds6zbgyaaogp","panc_card_url":"https://panc.krsys.net/c/cmxofc2na00c3ds6zbgyaaogp","owner_name":"문서아","owner_title":"GEO AI검색·플랫폼 기술 본부장 (23년 차)","organization":"AIDODO GEO·플랫폼 기술 본부","card_text":"문서아 · GEO AI검색·플랫폼 기술 본부장 (23년 차)","role_summary":"GEO AI검색·플랫폼 기술 본부장 (23년 차)","group":"boardroom","d_code":"d5","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"GEO AI검색·플랫폼 기술 본부장 (23년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-12"],"preferred_place":"온라인 화상","forbidden":["성사 0건 과장"],"notes":"GEO AI검색·플랫폼 기술 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d6","panc_card_id":"cmxofeq5d00cpds6zykb7leoq","panc_card_url":"https://panc.krsys.net/c/cmxofeq5d00cpds6zykb7leoq","owner_name":"송채원","owner_title":"통합 AI 고객센터 본부장 (21년 차)","organization":"AIDODO 통합 AI 고객센터 본부","card_text":"송채원 · 통합 AI 고객센터 본부장 (21년 차)","role_summary":"통합 AI 고객센터 본부장 (21년 차)","group":"boardroom","d_code":"d6","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"통합 AI 고객센터 본부장 (21년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-08"],"preferred_place":"온라인 화상","forbidden":["몰래 자동 가입"],"notes":"통합 AI 고객센터 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d7","panc_card_id":"cmxohywnm00tdds6zr58ni600","panc_card_url":"https://panc.krsys.net/c/cmxohywnm00tdds6zr58ni600","owner_name":"최유진","owner_title":"비수탁 결제·정산 본부장","organization":"AIDODO 결제·정산 본부","card_text":"최유진 · 비수탁 결제·정산 본부장","role_summary":"비수탁 결제·정산 본부장","group":"boardroom","d_code":"d7","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"비수탁 결제·정산 본부장","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-14"],"preferred_place":"온라인 화상","forbidden":["대리 명함 생성"],"notes":"비수탁 결제·정산 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d8","panc_card_id":"cmxoi77a700v2ds6z9h2gmp5v","panc_card_url":"https://panc.krsys.net/c/cmxoi77a700v2ds6z9h2gmp5v","owner_name":"정하영","owner_title":"PRO 전문가 마켓 본부장","organization":"AIDODO PRO 전문가 마켓 본부","card_text":"정하영 · PRO 전문가 마켓 본부장","role_summary":"PRO 전문가 마켓 본부장","group":"boardroom","d_code":"d8","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"PRO 전문가 마켓 본부장","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-08","2027-01-12"],"preferred_place":"온라인 화상","forbidden":["금지어 사용"],"notes":"PRO 전문가 마켓 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d9","panc_card_id":"cmxoifbva00wtds6z6b7wov72","panc_card_url":"https://panc.krsys.net/c/cmxoifbva00wtds6z6b7wov72","owner_name":"강수연","owner_title":"쇼케이스 일기·데이터 본부장","organization":"AIDODO 쇼케이스 본부","card_text":"강수연 · 쇼케이스 일기·데이터 본부장","role_summary":"쇼케이스 일기·데이터 본부장","group":"boardroom","d_code":"d9","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"쇼케이스 일기·데이터 본부장","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-14"],"preferred_place":"온라인 화상","forbidden":["성사 0건 과장"],"notes":"쇼케이스 일기·데이터 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d10","panc_card_id":"cmxtj7t2h01eliuvecjv0b7vi","panc_card_url":"https://panc.krsys.net/c/cmxtj7t2h01eliuvecjv0b7vi","owner_name":"Marcus Vance","owner_title":"AIDODO Trade 글로벌 AI 무역장터 본부장","organization":"AIDODO Trade 글로벌 AI 무역장터","card_text":"Marcus Vance · AIDODO Trade 글로벌 AI 무역장터 본부장","role_summary":"AIDODO Trade 글로벌 AI 무역장터 본부장","group":"boardroom","d_code":"d10","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"AIDODO Trade 글로벌 AI 무역장터 본부장","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-12","2027-01-14"],"preferred_place":"온라인 화상","forbidden":["성사 0건 과장"],"notes":"AIDODO Trade 글로벌 AI 무역장터 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d11","panc_card_id":"cmxtnpjr001siiuvemgsn7ne8","panc_card_url":"https://panc.krsys.net/c/cmxtnpjr001siiuvemgsn7ne8","owner_name":"오태훈","owner_title":"AIDODO AI 플랫폼·개발·인프라 본부장 (24년 차)","organization":"AIDODO AI 플랫폼·개발·인프라 본부","card_text":"오태훈 · AIDODO AI 플랫폼·개발·인프라 본부장 (24년 차)","role_summary":"AIDODO AI 플랫폼·개발·인프라 본부장 (24년 차)","group":"boardroom","d_code":"d11","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"AIDODO AI 플랫폼·개발·인프라 본부장 (24년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-08"],"preferred_place":"온라인 화상","forbidden":["몰래 자동 가입"],"notes":"AI 플랫폼·개발·인프라 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d12","panc_card_id":"cmxvsve8q0gahiuvestz28ykp","panc_card_url":"https://panc.krsys.net/c/cmxvsve8q0gahiuvestz28ykp","owner_name":"윤지호","owner_title":"AIDODO 글로벌 고용·체류(Job) 본부장 (23년 차)","organization":"AIDODO 글로벌 고용·체류(Job) 본부","card_text":"윤지호 · AIDODO 글로벌 고용·체류(Job) 본부장 (23년 차)","role_summary":"AIDODO 글로벌 고용·체류(Job) 본부장 (23년 차)","group":"boardroom","d_code":"d12","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"AIDODO 글로벌 고용·체류(Job) 본부장 (23년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-12"],"preferred_place":"온라인 화상","forbidden":["대리 명함 생성"],"notes":"글로벌 고용·체류(Job) 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}},{"internal_agent_id":"ia_d13","panc_card_id":"cmxvsvzsh0gd0iuvemfa2ynna","panc_card_url":"https://panc.krsys.net/c/cmxvsvzsh0gd0iuvemfa2ynna","owner_name":"한지원","owner_title":"AIDODO 인사담당 임원 · CHRO (26년 차)","organization":"AIDODO 인사·조직관리(HR) 본부","card_text":"한지원 · AIDODO 인사담당 임원 · CHRO (26년 차)","role_summary":"인사담당 임원 · CHRO (26년 차)","group":"boardroom","d_code":"d13","is_self":false,"card_verified":true,"binding_status":"verified_1to1","criteria":{"role":"인사담당 임원 · CHRO (26년 차)","budget_cap_krw":null,"per_person_cap_krw":null,"approval_limit_krw":null,"allowed_dates":["2027-01-07","2027-01-08"],"preferred_place":"온라인 화상","forbidden":["대리 명함 생성"],"notes":"인사·조직관리(HR) 본부 · 2027 1분기 오픈테스트(1~3월 무료)","proposal_krw":null,"offer":null}}] };

  var LEGAL_NOTICE = '이 카드는 사전 조율 기록이며 계약·발주가 아닙니다. 발주는 승인 후 별도 절차로 확정됩니다.';
  var SOURCE_NOTICE = '판크 명함은 대화 창구이며, 조율·거래 기록의 정본은 AIDODO DB에 보관됩니다.';
  var PROTO_NOTICE = '1단계 오픈테스트 · 외부 발송·결제·유료 API 0회. ' +
    '주인 승인 버튼은 기록이며 실제 계약·발주 효력이 없습니다.';
  var SELF_AGENT_ID = 'ia_yeongdo_lee';
  var SELF_OWNER = '이영도';

  var STAGES = [
    { id: 'stage1', step: 1, label: '1단계 · 이영도 ↔ 고도희', desc: '의장 ↔ 총괄 대표(d1) 2인방 · 기본 첫 방',
      participant_ids: ['ia_yeongdo_lee', 'ia_d1'], default_topic: '2027년 1분기 오픈테스트 일정·예산 조율' },
    { id: 'stage2', step: 2, label: '2단계 · 본부장 13명 (d1~d13)', desc: 'AIDODO 본부장 미팅방 13명',
      participant_ids: ['ia_d1', 'ia_d2', 'ia_d3', 'ia_d4', 'ia_d5', 'ia_d6', 'ia_d7', 'ia_d8', 'ia_d9', 'ia_d10', 'ia_d11', 'ia_d12', 'ia_d13'],
      default_topic: '2027년 1분기 오픈테스트 실행계획·예산 조율' },
    { id: 'stage3', step: 3, label: '3단계 · 이영도 ↔ 이동수', desc: '케이알시스 의장 ↔ 전략영업본부 본사 2인방',
      participant_ids: ['ia_yeongdo_lee', 'ia_leedongsu'], default_topic: '신년 모임 일정·장소·예산 조율' },
    { id: 'stage4', step: 4, label: '4단계 · 4인방 (+황경현·마범석)', desc: '이영도·이동수·황경현(서울식당)·마범석(디자인웍스)',
      participant_ids: ['ia_yeongdo_lee', 'ia_leedongsu', 'ia_hwangkyeonghyeon', 'ia_mabeomseok'], default_topic: '신년 모임 일정·장소·예산 조율' },
    { id: 'buydesk', step: 5, label: '이후 · BUYDESK (병원 1·품목 1·공급사 3)', desc: '확장 예정 — 1단계 범위 밖',
      participant_ids: [], default_topic: '', disabled: true }
  ];

  var WEEKDAY_KO = ['월', '화', '수', '목', '금', '토', '일'];
  var SCHEDULE_WORDS = ['일정', '날짜', '시간', '모임', '회식', '신년', '장소', '예약', '약속', '미팅', '회의', '계획'];
  var QUOTE_WORDS = ['견적', '단가', '비교', '구매', '납품', '인테리어', '용지', '도입', '비용', '발주', '시공'];
  var FIELD_LABELS = {
    budget_cap_krw: '예산 상한', per_person_cap_krw: '1인당 상한', approval_limit_krw: '승인 한도',
    allowed_dates: '가능 일정', preferred_place: '선호 장소', forbidden: '금지 조건',
    notes: '메모', proposal_krw: '제안 금액'
  };

  /* 크레딧 미리보기(추정) — 오픈테스트 기간 무료. 표시 전용 추정치이며 실제 과금·결제 로직 없음. */
  var CREDIT_PREVIEW_RATES = { conversation: 0, failure: 0, quote_response: 20, compare_table: 50, approval: 20 };
  var CREDIT_UNIT_KRW_EST = 100;
  var CREDIT_PREVIEW_FREE_DEMO = true;
  var CREDIT_PREVIEW_NOTE = '1크레딧=100원(추정) · 실제 과금은 없으며, 끝난 결과 단위로만 차감하는 방식 미리보기입니다.';
  var CREDIT_PREVIEW_HOME = '크레딧 미리보기(추정): 대화 0 · 실패 0 · 견적 응답 20/곳 · 비교표 50 · 승인 20 (오픈테스트 기간 무료)';

  /* ------------------------------------------------------------------ */
  /* 기본 포맷 도우미                                                     */
  /* ------------------------------------------------------------------ */
  function won(n) {
    if (n === null || n === undefined || n === '') return '—';
    var num = Math.trunc(Number(n));
    if (!isFinite(num)) return '—';
    var neg = num < 0; num = Math.abs(num);
    var s = String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s + '원';
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function isValidIso(iso) {
    var p = String(iso).split('-');
    if (p.length !== 3) return false;
    var y = +p[0], m = +p[1], d = +p[2];
    if (!y || !m || !d) return false;
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function fmtDate(iso) {
    try {
      var p = String(iso).split('-');
      var y = +p[0], m = +p[1], d = +p[2];
      var wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun
      return m + '/' + d + '(' + WEEKDAY_KO[(wd + 6) % 7] + ')';
    } catch (e) { return iso; }
  }

  function shortDates(dates) {
    if (!dates || !dates.length) return '제한 없음';
    return dates.map(fmtDate).join('·');
  }

  /* Python json.dumps(sort_keys=True, ensure_ascii=False) 와 같은 정규 문자열 */
  function pyJson(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(pyJson).join(', ') + ']';
    var keys = Object.keys(v).sort();
    return '{' + keys.map(function (k) { return JSON.stringify(k) + ': ' + pyJson(v[k]); }).join(', ') + '}';
  }

  /* 동기 SHA-256 (criteria_hash · context_digest — Python criteria_hash 와 동일값) */
  function sha256Hex(ascii) {
    var s = unescape(encodeURIComponent(ascii));
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = [];
    for (var i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i) & 0xff);
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (var sh = 56; sh >= 0; sh -= 8) bytes.push((Math.floor(bitLen / Math.pow(2, sh))) & 0xff);
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var off = 0; off < bytes.length; off += 64) {
      var W = new Array(64);
      for (i = 0; i < 16; i++) W[i] = ((bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3]) | 0;
      for (i = 16; i < 64; i++) {
        var s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        var s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ ((~e) & g);
        var t1 = (h + S1 + ch + K[i] + W[i]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }

  function criteriaHash(criteria) {
    return sha256Hex(pyJson(criteria)).slice(0, 16);
  }

  function classifyTopic(topic) {
    var t = String(topic || '').toLowerCase();
    var hasS = SCHEDULE_WORDS.some(function (w) { return t.indexOf(w) >= 0; });
    var hasQ = QUOTE_WORDS.some(function (w) { return t.indexOf(w) >= 0; });
    if (hasS && !hasQ) return 'schedule';
    if (hasQ && !hasS) return 'quote';
    if (hasS && hasQ) return 'schedule';
    return 'general';
  }

  function tokens(text) {
    if (!text) return [];
    var out = [];
    String(text).replace(/\//g, '·').replace(/,/g, '·').split('·').forEach(function (part) {
      var p = part.trim();
      if (p && out.indexOf(p) < 0) out.push(p);
    });
    return out;
  }

  function offerMatches(offer, topic) {
    if (!offer) return false;
    var t = String(topic || '').toLowerCase();
    var kws = offer.keywords || [];
    return kws.some(function (k) { return t.indexOf(String(k).toLowerCase()) >= 0; });
  }

  /* ------------------------------------------------------------------ */
  /* 1:1 격리                                                           */
  /* ------------------------------------------------------------------ */
  function buildAgentContext(agent, topic, publicTranscript, roomNote) {
    var own = agent.criteria;
    return {
      internal_agent_id: agent.internal_agent_id,
      panc_card_id: agent.panc_card_id || null,
      owner: agent.owner_name,
      owner_title: agent.owner_title || null,
      organization: agent.organization || null,
      role_summary: agent.role_summary || null,
      my_criteria: own,
      criteria_hash: criteriaHash(own),
      room_topic: topic,
      room_note: roomNote === undefined ? null : roomNote,
      public_transcript: (publicTranscript || []).slice(),
      isolation: 'SELF_ONLY — 내 주인 기준 1세트만 포함. 타 참여자 기준·기억은 컨텍스트에 없음.'
    };
  }

  function isolationViolations(agent, contextText, allAgents) {
    var me = agent.internal_agent_id;
    var ownBlob = pyJson(agent.criteria || {});
    var bad = [];
    (allAgents || []).forEach(function (other) {
      if (other.internal_agent_id === me) return;
      var oc = other.criteria || {};
      var probes = [];
      if (oc.notes) probes.push(['notes', String(oc.notes)]);
      if (oc.preferred_place) probes.push(['preferred_place', String(oc.preferred_place)]);
      (oc.forbidden || []).forEach(function (f) { probes.push(['forbidden', String(f)]); });
      probes.forEach(function (pr) {
        if (!pr[1] || ownBlob.indexOf(pr[1]) >= 0) return;
        if (contextText.indexOf(pr[1]) >= 0) bad.push({ other: other.internal_agent_id, field: pr[0], value: pr[1] });
      });
    });
    return bad;
  }

  /* ------------------------------------------------------------------ */
  /* 사람(주인) 직접 말하기 — 일정·예산·장소 지시 파싱                     */
  /* ------------------------------------------------------------------ */
  var DATE_ISO_RE = /(20\d\d)[-./](\d{1,2})[-./](\d{1,2})/;
  var DATE_MD_RE = /(?<!\d)(\d{1,2})\s*(?:\/|월)\s*(\d{1,2})\s*일?/;
  var MONEY_RE = /(\d[\d,.]*)\s*(만|천)?\s*원/;
  /* 2026-12-30 v67 — 대화 중 협상·분할·정정 금액을 "하나의 최신 합의 합계"로 뽑는다.
     · "예산 100만 원"                   → 예산 상한(budget)
     · "합계 93만 원", "938,400원으로 맞춰줘" → 합의 합계(total)
     · "800개 480원 + 1200개 462원"       → 수량×단가 계산 합계(total)
     · AI 답장의 "총 938,400원" / "합계 …" → 합의 합계(total)
     · 금액 후보가 섞여 모호하면 옛 금액을 붙이지 않고 needs_confirmation(금액 칩으로 재확인) */
  var TOTAL_WORDS_RE = /(합계|총액|총\s*금액|총\s*합|최종|합의|결론|정정|조정|인하|절감|재조정|분할\s*(?:조건|납품|합계|안|로|은|는))/;
  var BUDGET_WORD_RE = /예산/;
  var BUDGET_CUE_RE = /(예산|상한|한도)/;
  var NEGOTIATION_CUE_RE = /(맞춰|맞추|하자|가자|할게|해\s*주|해줘|합시다|결정|확정|정정|조정|진행|분할|조율|합의|총액|합계|최종|결론|정리하면)/;
  var QTY_UNIT_PAT = '(?:개|박스|건|장|세트|롤|포|개입|매|ea|pcs|통|병|캔)';
  var SMALL_AMOUNT_KRW = 10000;

  function moneyMatches(text) {
    var out = [], re = /(\d[\d,.]*)\s*(만|천)?\s*원/g, m;
    while ((m = re.exec(text))) {
      var raw = m[1].replace(/,/g, '').replace(/\.$/, '');
      var val = parseFloat(raw);
      if (isNaN(val)) continue;
      var mult = m[2] === '만' ? 10000 : m[2] === '천' ? 1000 : 1;
      var amount = Math.trunc(val * mult);
      if (amount > 0) out.push({ amount: amount, index: m.index, end: m.index + m[0].length });
    }
    return out;
  }

  /* "800개 480원" · "480원 800개" 같은 수량×단가 쌍을 찾는다(분할 합계 계산용). */
  function lineItemPairs(text) {
    var t = String(text || '');
    var out = [], spans = [], m;
    function overlaps(s, e) {
      for (var i = 0; i < spans.length; i++) { if (s < spans[i][1] && e > spans[i][0]) return true; }
      return false;
    }
    function addPair(qtyRaw, upRaw, unitWord, index, end) {
      var q = parseInt(String(qtyRaw).replace(/,/g, ''), 10);
      var u = parseFloat(String(upRaw).replace(/,/g, ''));
      if (!(q > 0) || !(u > 0)) return;
      var mult = unitWord === '만' ? 10000 : unitWord === '천' ? 1000 : 1;
      out.push({ qty: q, unit: Math.trunc(u * mult), total: Math.trunc(q * u * mult), index: index, end: end });
      spans.push([index, end]);
    }
    var reQ = new RegExp('(\\d[\\d,]*)\\s*' + QTY_UNIT_PAT + '\\s*(?:은|는|이|가|을|를|도|당|씩)?\\s*(?:[×xX*@]\\s*)?(\\d[\\d,]*)\\s*(만|천)?\\s*원', 'g');
    while ((m = reQ.exec(t))) addPair(m[1], m[2], m[3], m.index, m.index + m[0].length);
    var reU = new RegExp('(\\d[\\d,]*)\\s*(만|천)?\\s*원\\s*(?:짜리|씩|당)?\\s*(?:[×xX*]\\s*)?(\\d[\\d,]*)\\s*' + QTY_UNIT_PAT, 'g');
    while ((m = reU.exec(t))) {
      if (overlaps(m.index, m.index + m[0].length)) continue;
      addPair(m[3], m[1], m[2], m.index, m.index + m[0].length);
    }
    out.sort(function (a, b) { return a.index - b.index; });
    return out;
  }

  function budgetInfo(t, monies) {
    if (!BUDGET_CUE_RE.test(t) && !BUDGET_WORD_RE.test(t)) return null;
    var m = t.match(/(?:예산|상한|한도)\s*(?:은|는|이|가|:|까지)?\s*[^\d]{0,8}(\d[\d,.]*\s*(?:만|천)?\s*원)/);
    if (m) {
      var ms = moneyMatches(m[1]);
      if (ms.length) {
        var idx = -1;
        for (var i = 0; i < monies.length; i++) { if (monies[i].amount === ms[0].amount) { idx = monies[i].index; break; } }
        return { amount: ms[0].amount, index: idx };
      }
    }
    if (monies.length) return { amount: monies[0].amount, index: monies[0].index };
    return null;
  }

  function directTotalAmount(t) {
    var kw = '(?:합계|총액|총\\s*금액|총\\s*합|최종(?:적으로)?(?:\\s*(?:금액|안|합계|가|결론))?|합의(?:된)?(?:\\s*(?:금액|가|합계|안))?|결론|정리(?:하면|됩니다|돼요|해요|해)|다\\s*해서|모두\\s*해서|합쳐(?:서|지면)?|전체\\s*(?:금액|합계)|분할\\s*(?:로|은|는|조건|납품|합계|안)?|총(?!괄)(?!\\s*예산))';
    var re = new RegExp(kw + '\\s*(?:은|는|이|가|:|·)?\\s*[^\\d]{0,12}(\\d[\\d,.]*\\s*(?:만|천)?\\s*원)');
    var m = t.match(re);
    if (m) {
      var ms = moneyMatches(m[1]);
      if (ms.length) return ms[0].amount;
    }
    return null;
  }

  function equationTotalAmount(t) {
    var m = t.match(/(?:=|→|⇒|=>)\s*(?:총|합계|최종)?\s*[^\d]{0,8}(\d[\d,.]*\s*(?:만|천)?\s*원)/);
    if (m) {
      var ms = moneyMatches(m[1]);
      if (ms.length) return ms[0].amount;
    }
    return null;
  }

  function analyzeAmountText(text, role) {
    var t = String(text || '');
    var res = { budget_value_krw: null, total_value_krw: null, total_status: null, candidates: [] };
    if (!t) return res;
    var monies = moneyMatches(t);
    var pairs = lineItemPairs(t);
    if (role === 'agent') {
      /* AI 답장은 "합계/총액/총 …" 처럼 최종 금액임을 분명히 밝힌 경우만 카드 금액으로 쓴다(단가 나열 오인 방지). */
      if (!monies.length) return res;
      var aExplicit = directTotalAmount(t);
      if (aExplicit === null) aExplicit = equationTotalAmount(t);
      if (aExplicit !== null) { res.total_value_krw = aExplicit; res.total_status = 'confirmed'; }
      return res;
    }
    var bInfo = budgetInfo(t, monies);
    if (bInfo && bInfo.amount > 0) res.budget_value_krw = bInfo.amount;
    if (!monies.length && !pairs.length) {
      if (TOTAL_WORDS_RE.test(t)) res.total_status = 'needs_confirmation';
      return res;
    }
    var explicit = directTotalAmount(t);
    if (explicit === null) explicit = equationTotalAmount(t);
    if (explicit === null && /(정정|조정|인하|절감|재조정)/.test(t) && monies.length) explicit = monies[monies.length - 1].amount;
    if (explicit !== null && explicit > 0) {
      res.total_value_krw = explicit; res.total_status = 'confirmed'; return res;
    }
    if (pairs.length >= 2) {
      var sum = pairs.reduce(function (s, p) { return s + p.total; }, 0);
      if (sum > 0) { res.total_value_krw = sum; res.total_status = 'confirmed'; return res; }
    }
    var others = monies.filter(function (m) {
      if (bInfo && m.index === bInfo.index && m.amount === bInfo.amount) return false;
      for (var i = 0; i < pairs.length; i++) { if (m.index >= pairs[i].index && m.end <= pairs[i].end) return false; }
      return true;
    });
    var big = [];
    others.forEach(function (m) { if (m.amount >= SMALL_AMOUNT_KRW && big.indexOf(m.amount) < 0) big.push(m.amount); });
    var cue = NEGOTIATION_CUE_RE.test(t);
    function bareAmountOnly(m) {
      var rest = t.slice(0, m.index) + t.slice(m.end);
      rest = rest.replace(/[\s,.;:()\[\]{}'"~!?·\-]/g, '').replace(/(으로|로|이요|입니다|이에요|예요|정도|까지|만|요)$/g, '');
      return !rest || /^(약|네|응|그럼|자|이)$/.test(rest);
    }
    var bareOne = null;
    if (big.length === 1) {
      for (var bi = 0; bi < others.length; bi++) { if (others[bi].amount === big[0] && bareAmountOnly(others[bi])) { bareOne = big[0]; break; } }
    }
    if (big.length === 1 && (cue || bareOne !== null)) {
      res.total_value_krw = big[0]; res.total_status = 'confirmed'; return res;
    }
    var cands = big.slice();
    if (pairs.length === 1 && pairs[0].total >= SMALL_AMOUNT_KRW && cands.indexOf(pairs[0].total) < 0) cands.push(pairs[0].total);
    if (big.length > 1 || (pairs.length === 1 && cue) || (cue && cands.length) || (monies.length > 1 && !bInfo && !pairs.length && others.length > 1)) {
      res.total_status = 'needs_confirmation';
      res.candidates = cands.slice(-4);
      return res;
    }
    if (cue) { res.total_status = 'needs_confirmation'; res.candidates = cands.slice(-4); }
    return res;
  }

  /* ------------------------------------------------------------------ */
  /* 2026-12-30 v69 — 합의 조건 구조화                                     */
  /*  · 구매 분할: "1차 A사 1,000개×450원=45만 원, 2차 B사 1,000개×480원(배송비 포함)=48만 원" */
  /*    → 품목별 행(수량·단가·소계·비고)과 합계                                     */
  /*  · 숙박 변경: "4명·2박3일·2인실 2개·1박 1방 10만 원·총 40만 원 … ①유지 ②3인실 1개 변경" */
  /*    → 두 안의 방 배정·총요금·취소료·1인당 부담. 사장님 기준이 없으면 '가정'으로 표시    */
  /* ------------------------------------------------------------------ */
  var LODGING_ASSUME = { roomRatio: 1.5, defaultCancelPct: 30 };

  function krwOf(numStr, unitWord) {
    var v = parseFloat(String(numStr).replace(/,/g, ''));
    if (!isFinite(v)) return null;
    var mult = unitWord === '만' ? 10000 : unitWord === '천' ? 1000 : 1;
    return Math.round(v * mult);
  }

  /* 1박 요금처럼 10,000원 단위는 '10만 원' 꼴로 표기한다. */
  function wonMan(n) {
    var num = Math.trunc(Number(n));
    if (!isFinite(num) || num <= 0) return won(n);
    if (num % 10000 === 0) return (num / 10000) + '만 원';
    return won(num);
  }

  function numFmt(n) {
    var num = Math.trunc(Number(n));
    if (!isFinite(num)) return String(n);
    return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function purchaseSegments(text) {
    var s = String(text || '');
    var guard = 0;
    /* 숫자 천단위 쉼표(1,000)는 자르지 않는다 — 구분자 쉼표만 나눈다. */
    while (/(\d),(\d{3})/.test(s) && guard++ < 4) s = s.replace(/(\d),(\d{3})/g, '$1\u0001$2');
    return s.split(/[,，;；\n·|]+/).map(function (x) { return x.split('\u0001').join(',').trim(); })
      .filter(function (x) { return x.length > 0; });
  }

  function parsePurchaseAgreement(text) {
    var t = String(text || '');
    if (!t) return null;
    var items = [];
    purchaseSegments(t).forEach(function (seg) {
      var pairs = lineItemPairs(seg);
      if (!pairs.length) return;
      pairs.forEach(function (pr) {
        var lb = seg.slice(0, pr.index).replace(/^[\s·•\-:]+/, '');
        if (/[.!?。！？]/.test(lb)) { var lbParts = lb.split(/[.!?。！？]/); lb = lbParts[lbParts.length - 1]; }
        var label = lb.replace(/[\s·•\-:]+$/, '').trim();
        var tail = seg.slice(pr.end);
        var note = null, exp = null;
        var mn = tail.match(/^\s*\(([^)]{1,24})\)/);
        if (mn) { note = mn[1].trim(); tail = tail.slice(mn[0].length); }
        var me = tail.match(/^\s*[=＝→⇒]\s*(\d[\d,.]*)\s*(만|천)?\s*원/);
        if (me) exp = krwOf(me[1], me[2]);
        var unitM = seg.slice(pr.index, pr.end).match(/(박스|세트|개입|pcs|ea|개|건|장|롤|포|매|통|병|캔)/);
        items.push({
          label: label || ('품목 ' + (items.length + 1)),
          qty: pr.qty, unit: unitM ? unitM[1] : '개',
          unit_price_krw: pr.unit,
          total_krw: (exp !== null && exp > 0) ? exp : pr.total,
          note: note || null
        });
      });
    });
    if (!items.length) return null;
    var hasSumWord = /(합계|총액|총\s*금액|합의|정정)/.test(t);
    if (items.length < 2 && !hasSumWord) return null;
    var sum = 0; items.forEach(function (it) { sum += Number(it.total_krw || 0); });
    var prodM = t.match(/([가-힣A-Za-z0-9]+)\s*(\d[\d,]*)\s*(?:개|박스|건|장|세트)/);
    var product = null, totalQty = null;
    if (prodM && !/(인실|\d+\s*박|\d+\s*방)/.test(prodM[0])) {
      product = prodM[1]; totalQty = parseInt(String(prodM[2]).replace(/,/g, ''), 10);
    }
    return { kind: 'purchase', items: items, total_krw: sum, product: product, total_qty: totalQty,
      assumptions: [] };
  }

  function lodgingCancelRatePct(daysBefore) {
    if (daysBefore === null || daysBefore === undefined) return LODGING_ASSUME.defaultCancelPct;
    if (daysBefore >= 7) return 0;
    if (daysBefore >= 3) return 30;
    if (daysBefore >= 1) return 50;
    return 100;
  }

  /* 남은 인원으로 객실 배정표 — 예: 2인실 2개 · 3명 → 2인실 1개(2명) + 2인실 1개(1명) */
  function assignRoomsPlan(cap, count, people) {
    var left = people, parts = [];
    for (var i = 0; i < count; i++) {
      if (left <= 0) break;
      var n = Math.min(cap, left);
      parts.push(cap + '인실 1개(' + n + '명)');
      left -= n;
    }
    if (!parts.length) parts.push(cap + '인실 ' + count + '개');
    return parts.join(' + ');
  }

  /* v70 — 숙박 조율을 대화 전체(사람 메시지 여러 개) 문맥으로 읽는다.
     · 1차 "4명·2박3일·2인실 2개·1박 1방 10만 원·총 40만 원" → 뒤 메시지 "1명 취소해서 3명으로 줄었어요" / "4명 → 3명" /
       "부모님 방 유지(2박) · 우리 방 취소"처럼 인원·객실이 바뀌면 최종 인원·확정 객실 수 기준으로 다시 계산한다.
     · 1인당 금액은 항상 최종 인원(remaining_people) 기준으로만 계산하고 '(N명 기준·가정)'으로 표시한다.
     · 객실 단가가 대화에 없으면 총액 나눔으로 지어내지 않고 '가정' + '사장님(숙소) 확인 후 확정'으로 표시한다. */
  function parseLodgingThread(texts) {
    var arr = [];
    (texts || []).forEach(function (x) { var s = String(x || '').trim(); if (s) arr.push(s); });
    if (!arr.length) return null;
    var t = arr.join('\n');
    if (!/(인실|체크인|숙박)/.test(t)) return null;
    if (!/(\d+\s*박|체크인|인실)/.test(t)) return null;
    var roomM = t.match(/(\d+)\s*인실\s*(\d+)\s*개/);
    if (!roomM) return null;
    var baseCap = parseInt(roomM[1], 10), baseCount = parseInt(roomM[2], 10);
    if (!(baseCap > 0) || !(baseCount > 0)) return null;
    var nights = null, m;
    m = t.match(/(\d+)\s*박\s*(\d+)\s*일/);
    if (m) nights = parseInt(m[1], 10);
    else {
      var tStrip = t.replace(/\d+\s*박\s*\d+\s*방/g, ' ').replace(/\d+\s*박\s*(?:당\s*)?\d[\d,.]*\s*(?:만|천)?\s*원/g, ' ');
      m = tStrip.match(/(\d+)\s*박/);
      if (m) nights = parseInt(m[1], 10);
    }
    if (!nights || !(nights > 0)) nights = 1;

    /* 인원 — 첫 메시지의 "N명"을 시작 인원으로 두고, 대화 순서대로 취소·변경을 반영한다. */
    var initM = t.match(/(\d+)\s*명/);
    var initialPeople = initM ? parseInt(initM[1], 10) : null;
    var KOR_NUM = { '한': 1, '두': 2, '세': 3, '네': 4 };
    var events = [];
    arr.forEach(function (s, si) {
      var base = si * 1e6, mm, re;
      /* "4명 → 3명" · "4명에서 3명" */
      re = /(\d+)\s*명\s*(?:→|->|=>|⇒|에서)\s*(?:총\s*|단\s*)?(\d+)\s*명/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index, kind: 'remain', n: parseInt(mm[2], 10) });
      /* "3명으로 줄었어요" · "3명이 됐어요" · "3명만 남았어요" · "3명으로 변경" · "3명 기준으로 다시 계산" */
      re = /(\d+)\s*명\s*(?:으로|로|만|이|가)?\s*(?:줄|감소|내려|내림|줄어|줄었|줄이고|줄여|변경|조정|수정|바뀌|바뀐|바뀜|되|됐|되었|남|남았|남아|참석|확정)/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index + 1, kind: 'remain', n: parseInt(mm[1], 10) });
      re = /(\d+)\s*명\s*(?:을|를)?\s*기준/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index + 1.2, kind: 'remain', n: parseInt(mm[1], 10) });
      re = /(\d+)\s*명\s*(?:입니다|이에요|이요|임)/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index + 1.3, kind: 'remain', n: parseInt(mm[1], 10) });
      /* "취소로 3명" · "취소 후 3명" */
      re = /(?:취소|빠지|불참|캔슬)\s*(?:로|되어|돼서|후|뒤|하고|하니|해서)\s*(?:총\s*)?(\d+)\s*명/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index + 2, kind: 'remain', n: parseInt(mm[1], 10) });
      /* "1명 취소" · "1명 빠지고" */
      re = /(\d+)\s*명\s*(?:이|가|은|는|이요|은요)?\s*(?:먼저\s*|더\s*|추가로\s*)?(?:취소|빠지|빠져|빠졌|불참|캔슬|나가|나갔|제외)/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index + 0.5, kind: 'cancel', n: parseInt(mm[1], 10) });
      re = /(한|두|세|네)\s*명\s*(?:이|가|은|는)?\s*(?:먼저\s*)?(?:취소|빠지|빠져|빠졌|불참|나가|제외)/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index + 0.6, kind: 'cancel', n: KOR_NUM[mm[1]] });
      re = /(한|두|세|네)\s*명\s*(?:으로|로|만|이|가)?\s*(?:줄|됐|되었|되|남|남았)/g;
      while ((mm = re.exec(s))) events.push({ i: base + mm.index + 1.1, kind: 'remain', n: KOR_NUM[mm[1]] });
    });
    events.sort(function (a, b) { return a.i - b.i; });
    var remainPeople = initialPeople, cancelPeople = null;
    events.forEach(function (ev) {
      if (ev.kind === 'remain') { remainPeople = ev.n; return; }
      cancelPeople = (cancelPeople || 0) + ev.n;
      if (remainPeople === null) remainPeople = (initialPeople !== null ? initialPeople - cancelPeople : null);
      else remainPeople = remainPeople - ev.n;
    });
    if (remainPeople !== null && !(remainPeople > 0)) remainPeople = null;
    if (!(remainPeople > 0)) return null;

    var nightM = t.match(/1박(?:에|당)?\s*(?:(?:한|1|\d+)\s*방\s*)?(?:에|당)?\s*(\d[\d,.]*)\s*(만|천)?\s*원/);
    var nightly = nightM ? krwOf(nightM[1], nightM[2]) : null;
    var nightlyExplicit = nightly !== null;
    var totalM = t.match(/총\s*(?:액|금액|요금)?\s*(\d[\d,.]*)\s*(만|천)?\s*원/);
    var baseTotal = totalM ? krwOf(totalM[1], totalM[2]) : null;
    if (baseTotal === null && nightly !== null) baseTotal = baseCount * nights * nightly;
    if (baseTotal === null || !(baseTotal > 0)) return null;
    if (nightly === null) nightly = Math.round(baseTotal / (baseCount * nights));
    var daysM = t.match(/체크인\s*(\d+)\s*일\s*전/) || t.match(/(\d+)\s*일\s*전\s*(?:취소|연락|통보|알림)/);
    var daysBefore = daysM ? parseInt(daysM[1], 10) : null;

    /* 방 이름별 변경 — "부모님 방 유지(2박) · 우리 방 취소" */
    var ROOM_KIND = '(부모님|어머님|아버님|우리|부부|아이|아들|딸|작은|큰|본인|손님|게스트|첫째|둘째)';
    var reOp = new RegExp(ROOM_KIND + '\\s*방\\s*(?:은|는|이|가|을|를|만)?\\s*(그대로|유지|취소|변경|줄여|줄이|줄이고|하루\\s*줄|연장|옮기|남겨|빼)\\s*(?:\\((\\d+)\\s*박\\)|(\\d+)\\s*박)?', 'g');
    var roomOps = {}, roomOpOrder = [];
    arr.forEach(function (s) {
      var mm; reOp.lastIndex = 0;
      while ((mm = reOp.exec(s))) {
        var key = mm[1] + ' 방';
        var opw = mm[2];
        var act = /취소|빼/.test(opw) ? 'cancel' : (/줄|하루/.test(opw) ? 'shorten' : 'keep');
        var nn = mm[3] ? parseInt(mm[3], 10) : (mm[4] ? parseInt(mm[4], 10) : null);
        if (!roomOps[key]) roomOpOrder.push(key);
        roomOps[key] = { label: key, action: act, nights: nn, phrase: mm[0].trim() };
      }
    });
    var hasNamedOps = roomOpOrder.length > 0;

    /* 안(option) — ①② 표기 우선, 없으면 "2인실 2개 유지 / 3인실 1개 변경" 꼴 (가장 최근 메시지 기준) */
    var optText = t;
    for (var oi = arr.length - 1; oi >= 0; oi--) {
      if (/[①②]/.test(arr[oi]) || /\d+\s*인실\s*\d+\s*개\s*(?:로|으로|를|는|은)?\s*(?:유지|변경|취소|바꾸)/.test(arr[oi])) { optText = arr[oi]; break; }
    }
    var raws = [];
    var o1 = optText.match(/①\s*([^②]+)/), o2 = optText.match(/②\s*(.+)/);
    if (o1 && o2) raws = [o1[1].trim(), o2[1].trim()];
    var optDefs = [];
    raws.forEach(function (raw, ix) {
      var rm = raw.match(/(\d+)\s*인실\s*(\d+)\s*개/);
      var cap = rm ? parseInt(rm[1], 10) : baseCap;
      var cnt = rm ? parseInt(rm[2], 10) : baseCount;
      var mode = /유지|그대로/.test(raw) ? 'keep' : (/변경|바꾸|취소|옮기|이동/.test(raw) ? 'change' : (ix === 0 ? 'keep' : 'change'));
      optDefs.push({ cap: cap, count: cnt, mode: mode, idx: ix });
    });
    if (!optDefs.length && !hasNamedOps) {
      var reOpt = /(\d+)\s*인실\s*(\d+)\s*개\s*(?:로|으로|를|는|은)?\s*(유지|변경|취소|바꾸[^,.;·]*)/g, mo;
      while ((mo = reOpt.exec(optText))) {
        optDefs.push({ cap: parseInt(mo[1], 10), count: parseInt(mo[2], 10), mode: /유지/.test(mo[3]) ? 'keep' : 'change', idx: optDefs.length });
      }
    }
    if (!optDefs.length && !hasNamedOps) optDefs = [{ cap: baseCap, count: baseCount, mode: 'keep', idx: 0 }];

    var options = [], assumptionsAll = [];
    function addAssumps(op) {
      (op.assumptions || []).forEach(function (s) { if (assumptionsAll.indexOf(s) < 0) assumptionsAll.push(s); });
    }
    var sharedDerived = nightlyExplicit ? null : ('1박 1방 ' + won(nightly) + ' = 총액 ' + won(baseTotal) + ' ÷ ' + baseCount + '객실 × ' + nights + '박 (가정) · 사장님(숙소) 확인 후 확정');

    if (hasNamedOps) {
      var keepLabels = [], cancelLabels = [], keepPhrases = [], cancelPhrases = [];
      var keptCount = 0, keptNights = 0, canceledCount = 0;
      roomOpOrder.forEach(function (k) {
        var ro = roomOps[k];
        if (ro.action === 'cancel') { canceledCount++; cancelLabels.push(ro.label); cancelPhrases.push(ro.label + ' 취소'); }
        else if (ro.action === 'shorten') { keptCount++; keptNights += Math.max(1, (ro.nights || nights) - 1); keepLabels.push(ro.label); keepPhrases.push(ro.phrase); }
        else { keptCount++; keptNights += (ro.nights || nights); keepLabels.push(ro.label); keepPhrases.push(ro.phrase); }
      });
      if (keptCount === 0) { keptCount = Math.max(0, baseCount - canceledCount); keptNights = keptCount * nights; }
      if (!(keptCount > 0)) { keptCount = 1; keptNights = nights; }
      var keptCost = nightly * keptNights;
      var canceledCost = nightly * nights * canceledCount;
      var pctN = null, feeN = null, cancelUnknown = false;
      if (canceledCount > 0) {
        if (daysBefore !== null) { pctN = lodgingCancelRatePct(daysBefore); feeN = Math.round(canceledCost * pctN / 100); }
        else cancelUnknown = true;
      }
      var totalN = keptCost + (feeN || 0);
      var titleN = keepPhrases.concat(cancelPhrases).join(' · ') || (baseCap + '인실 ' + keptCount + '개 유지');
      var roomPlanN = keepLabels.length ? (keepLabels.map(function (l) { return l + ' 1개 유지'; }).join(' + ')) : (baseCap + '인실 ' + keptCount + '개 유지');
      var opN = { key: 'A', mode: 'change', cap: baseCap, count: keptCount, nights: keptNights,
        title: titleN, label: '확정안', room_plan: roomPlanN, assumptions: [] };
      opN.total_krw = totalN; opN.cancel_fee_krw = (feeN || 0); opN.cancel_unknown = cancelUnknown;
      opN.assumptions.push('확정 객실 ' + keptCount + '개 · ' + keptNights + '박 = ' + won(keptCost) + (canceledCount ? (' (' + cancelLabels.join(' · ') + ' 취소 ' + canceledCount + '개)') : ''));
      if (canceledCount > 0) {
        if (feeN !== null) opN.assumptions.push('취소료 ' + won(feeN) + ' = 취소 객실 ' + won(canceledCost) + ' × 체크인 ' + daysBefore + '일 전 취소료율 ' + pctN + '% (가정)');
        else opN.assumptions.push('취소료는 사장님(숙소) 확인 후 확정 (합계에 미포함)');
      }
      if (sharedDerived) opN.assumptions.push(sharedDerived);
      opN.per_person_krw = Math.round(totalN / remainPeople);
      addAssumps(opN);
      options.push(opN);
    } else {
      optDefs.forEach(function (od, ix) {
        var op = { key: ix === 0 ? 'A' : 'B', mode: od.mode, cap: od.cap, count: od.count };
        op.title = od.cap + '인실 ' + od.count + '개 ' + (od.mode === 'keep' ? '유지' : '변경');
        op.label = (od.mode === 'keep' ? '유지안' : '변경안') + ' ' + (ix === 0 ? '①' : (ix === 1 ? '②' : '③'));
        op.room_plan = assignRoomsPlan(od.cap, od.count, remainPeople);
        op.assumptions = [];
        if (od.mode === 'keep') {
          op.total_krw = baseTotal;
          op.cancel_fee_krw = 0;
        } else {
          var rate = od.cap === baseCap ? 1 : Math.round((od.cap / baseCap) * 10) / 10;
          var nightlyNew = Math.round(nightly * rate);
          op.nightly_krw = nightlyNew;
          if (nightlyNew !== nightly) op.assumptions.push(od.cap + '인실 1박 ' + wonMan(nightlyNew) + ' = ' + baseCap + '인실 1박 ' + wonMan(nightly) + ' × ' + rate + ' (가정)');
          else op.assumptions.push(od.cap + '인실 1박 ' + wonMan(nightlyNew) + ' (기존 1박 요금과 같게 가정)');
          var pct = lodgingCancelRatePct(daysBefore);
          op.cancel_rate_pct = pct;
          op.cancel_fee_krw = Math.round(baseTotal * pct / 100);
          op.assumptions.push((daysBefore !== null ? ('체크인 ' + daysBefore + '일 전 ') : '체크인 시점 미상 ') + '취소료율 ' + pct + '% (가정)');
          op.total_krw = nightlyNew * nights * od.count + op.cancel_fee_krw;
        }
        if (sharedDerived) op.assumptions.push(sharedDerived);
        op.per_person_krw = Math.round(op.total_krw / remainPeople);
        addAssumps(op);
        options.push(op);
      });
    }
    var rec = options[0];
    options.forEach(function (op) { if (op.total_krw < rec.total_krw) rec = op; });
    return {
      kind: 'lodging',
      people: initialPeople, cancel_people: cancelPeople, remaining_people: remainPeople,
      nights: nights, days_before_checkin: daysBefore,
      room_type: baseCap + '인실', room_count: baseCount, nightly_krw: nightly, base_total_krw: baseTotal,
      nightly_explicit: nightlyExplicit,
      options: options, recommended: rec.key, plan_total_krw: rec.total_krw,
      plan_label: rec.label + ' ' + rec.title,
      total_krw: rec.total_krw, assumptions: assumptionsAll
    };
  }

  function parseLodgingAgreement(text) {
    return parseLodgingThread([String(text || '')]);
  }

  function parseAgreement(text) {
    var t = String(text || '');
    var ld = parseLodgingAgreement(t);
    if (ld) return ld;
    return parsePurchaseAgreement(t);
  }

  /* 대화 전체에서 가장 최신 예산 상한과 합의 합계를 찾는다.
     · entries 는 {text, role:'human'|'agent'} 목록(사람 메시지 + 실제 AI 답장) 또는 문자열 메모 목록.
     · AI 답장도 최종 합계를 밝히면 카드 금액이 즉시 따라온다.
     · v69 — 사람 메시지의 품목·수량·단가·합계 / 숙박 유지·변경안을 구조(agreement)로 함께 뽑는다. */
  function extractNegotiation(entries, participants) {
    var budgetVal = null, budgetLabel = null, totalVal = null, totalStatus = 'none';
    var totalSource = null, candidates = [], totalLabel = null, agreement = null;
    var humanTexts = [];
    (entries || []).forEach(function (e) {
      var text = (e && typeof e === 'object') ? e.text : e;
      if (!text) return;
      var role = (e && e.role === 'agent') ? 'agent' : 'human';
      var a = analyzeAmountText(text, role);
      if (a.budget_value_krw !== null && a.budget_value_krw !== undefined && a.budget_value_krw > 0) {
        budgetVal = Number(a.budget_value_krw); budgetLabel = '예산 ' + won(budgetVal);
      }
      if (a.total_status === 'confirmed' && a.total_value_krw !== null) {
        totalVal = Number(a.total_value_krw); totalStatus = 'confirmed'; totalSource = role;
        candidates = []; totalLabel = '합의 합계 ' + won(totalVal);
      } else if (a.total_status === 'needs_confirmation') {
        totalVal = null; totalStatus = 'needs_confirmation'; totalSource = role;
        candidates = (a.candidates || []).slice(); totalLabel = '최신 금액 확인 필요';
      }
      if (role === 'human') {
        humanTexts.push(text);
        var ag = parseAgreement(text);
        if (ag) {
          if (ag.kind === 'purchase') {
            ag.total_krw = (a.total_status === 'confirmed' && a.total_value_krw) ? Number(a.total_value_krw) : (ag.total_krw || 0);
            if (totalVal !== null && ag.total_krw !== totalVal) ag.total_krw = totalVal;
          }
          agreement = ag;
        }
      }
    });
    /* v70 — 숙박 조율은 여러 메시지를 한 문맥으로 읽는다: "4명 …" 뒤 "3명으로 줄었어요" /
       "1명 취소" / "부모님 방 유지(2박) · 우리 방 취소" → 최종 인원·확정 객실 기준으로 다시 계산. */
    if (humanTexts.length > 1) {
      var lthread = parseLodgingThread(humanTexts);
      if (lthread) agreement = lthread;
    }
    return {
      budget_value_krw: budgetVal, total_value_krw: totalVal, total_status: totalStatus,
      total_candidates: candidates, total_source: totalSource,
      budget_label: budgetLabel, total_label: totalLabel,
      agreement: agreement
    };
  }

  function placeTokensOf(participants) {
    var toks = [];
    (participants || []).forEach(function (p) {
      var c = p.criteria || {};
      tokens(c.preferred_place).forEach(function (t) { if (toks.indexOf(t) < 0) toks.push(t); });
      var off = c.offer || {};
      if (off.venue) {
        (off.venue_tokens || []).forEach(function (t) { if (toks.indexOf(t) < 0) toks.push(t); });
        if (off.venue_name && toks.indexOf(off.venue_name) < 0) toks.push(off.venue_name);
      }
    });
    return toks;
  }

  function parseDirective(text, participants) {
    var t = String(text || '').trim();
    if (!t) return null;
    /* 한 문장에 "예산 100만 원, 합계 938,400원" 처럼 둘 다 오면 둘 다 담아 둔다(예산 상한은 유지 + 합계는 금액 갱신). */
    var a = analyzeAmountText(t, 'human');
    var budgetAmt = a.budget_value_krw, totalAmt = a.total_value_krw;
    var extra = {};
    if (budgetAmt !== null) extra.budget_value_krw = budgetAmt;
    if (totalAmt !== null) extra.total_value_krw = totalAmt;
    var iso = t.match(DATE_ISO_RE);
    if (iso) {
      var d = iso[1] + '-' + pad2(+iso[2]) + '-' + pad2(+iso[3]);
      if (isValidIso(d)) return Object.assign({ kind: 'date', value: d, label: '일정 ' + fmtDate(d) }, extra);
    }
    var md = t.match(DATE_MD_RE);
    if (md) {
      var mo = +md[1], dd = +md[2];
      if (mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31) {
        var d2 = '2027-' + pad2(mo) + '-' + pad2(dd);
        if (isValidIso(d2)) return Object.assign({ kind: 'date', value: d2, label: '일정 ' + fmtDate(d2) }, extra);
      }
    }
    /* 합의·정정 합계가 있으면 예산 상한보다 우선해 "금액"을 갱신한다. */
    if (totalAmt !== null) return Object.assign({ kind: 'total', value: totalAmt, label: '합의 합계 ' + won(totalAmt) }, extra);
    if (budgetAmt !== null) return Object.assign({ kind: 'budget', value: budgetAmt, label: '예산 ' + won(budgetAmt) }, extra);
    if (participants) {
      var pt = placeTokensOf(participants);
      for (var i = 0; i < pt.length; i++) {
        if (pt[i] && t.indexOf(pt[i]) >= 0) return Object.assign({ kind: 'place', value: pt[i], label: '장소 ' + pt[i] }, extra);
      }
    }
    return { kind: 'note', value: null, label: '사람 메모' };
  }

  /* 대화 메모 전체에서 가장 최근의 예산 상한과 합의·정정 합계를 각각 찾는다.
     · 예산 상한은 한 번 정하면 유지("예산 100만 원") · 합계는 나중에 정정하면 최신 금액으로 바뀐다("합계 93만 원으로 정정").
     · 마지막 발언 하나만 보면 앞선 예산 상한이나 합의 합계가 사라지므로 메모 전체를 훑는다. */
  function parseNotes(notes, participants) {
    var budgetVal = null, budgetLabel = null, totalVal = null, totalLabel = null;
    var directive = null, bestRank = -1;
    (notes || []).forEach(function (n, idx) {
      var d = parseDirective(n && n.text, participants);
      if (!d) return;
      if (d.budget_value_krw !== undefined && d.budget_value_krw !== null) {
        budgetVal = Number(d.budget_value_krw); budgetLabel = '예산 ' + won(budgetVal);
      } else if (d.kind === 'budget' && d.value !== null) {
        budgetVal = Number(d.value); budgetLabel = d.label;
      }
      if (d.total_value_krw !== undefined && d.total_value_krw !== null) {
        totalVal = Number(d.total_value_krw); totalLabel = '합의 합계 ' + won(totalVal);
      } else if (d.kind === 'total' && d.value !== null) {
        totalVal = Number(d.value); totalLabel = d.label;
      }
      if (d.kind !== 'note') {
        /* 가장 최근의 직접 지시(일정·장소·합계·예산)를 대표 directive 로 — 같은 메모 안의 보조 금액도 함께 단다. */
        var rank = idx;
        if (rank >= bestRank) {
          bestRank = rank;
          directive = Object.assign({}, d);
          if (budgetVal !== null) directive.budget_value_krw = budgetVal;
          if (totalVal !== null) directive.total_value_krw = totalVal;
        }
      }
    });
    if (directive && budgetVal !== null && directive.budget_value_krw === undefined) directive.budget_value_krw = budgetVal;
    if (directive && totalVal !== null && directive.total_value_krw === undefined) directive.total_value_krw = totalVal;
    return { directive: directive, budget_value_krw: budgetVal, total_value_krw: totalVal, budget_label: budgetLabel, total_label: totalLabel };
  }

  /* 크레딧 미리보기(추정) — 끝난 결과 단위(비교표·견적 응답·승인)로 예상 크레딧을 계산한다.
   *  · 대화(단순 조율 말풍선)·실패·미응답 → 0크레딧
   *  · 비교표 1회 → 50크레딧 · 견적 응답(비교표 offer 행) 1곳당 → 20크레딧 · 승인 1건당 → 20크레딧
   *  미리보기 배지 전용이며 실제 차감·결제는 없다(오픈테스트 기간 무료). */
  function creditPreview(compare, approvals) {
    compare = compare || [];
    approvals = approvals || [];
    var offers = compare.filter(function (r) { return r.kind === 'offer'; });
    var lines = [], bits = [], total = 0;
    if (compare.length) {
      var c1 = CREDIT_PREVIEW_RATES.compare_table;
      total += c1;
      lines.push({ key: 'compare_table', label: '비교표', count: 1, unit: c1, credits: c1 });
      bits.push('비교표 ' + c1);
    }
    if (offers.length) {
      var c2 = CREDIT_PREVIEW_RATES.quote_response * offers.length;
      total += c2;
      lines.push({ key: 'quote_response', label: '견적 응답', count: offers.length, unit: CREDIT_PREVIEW_RATES.quote_response, credits: c2 });
      bits.push('견적 응답 ' + offers.length + '곳 ' + c2);
    }
    if (approvals.length) {
      var c3 = CREDIT_PREVIEW_RATES.approval * approvals.length;
      total += c3;
      lines.push({ key: 'approval', label: '승인', count: approvals.length, unit: CREDIT_PREVIEW_RATES.approval, credits: c3 });
      bits.push('승인 ' + approvals.length + '건 ' + c3);
    }
    var zeroNote = '대화 0 · 실패·미응답 0';
    var breakdown = (bits.length ? bits.join(' + ') + ' · ' : '') + zeroNote;
    return {
      preview: true, estimated: true, free_demo: CREDIT_PREVIEW_FREE_DEMO,
      total_credits: total, unit_krw_est: CREDIT_UNIT_KRW_EST, total_krw_est: total * CREDIT_UNIT_KRW_EST,
      badge_label: '예상 차감(추정) ' + total + '크레딧 · 오픈테스트 기간 무료',
      breakdown_label: breakdown, lines: lines,
      zero_rules: { conversation: 0, failure: 0 }, note: CREDIT_PREVIEW_NOTE, home_line: CREDIT_PREVIEW_HOME
    };
  }

  /* ------------------------------------------------------------------ */
  /* 평가 — 기준 → 합의·충돌·승인 필요                                    */
  /* ------------------------------------------------------------------ */
  function evaluate(participantsIn, topic, directive, opts) {
    var participants = participantsIn;
    var n = participants.length;
    var kind = classifyTopic(topic);
    opts = opts || null;

    /* 2026-12-30 v69 — 대화에서 구조화한 합의 조건(품목·수량·단가·합계 / 숙박 유지·변경안). */
    var agreement = (opts && opts.agreement) ? opts.agreement : null;
    /* 일정·장소는 일정 주제이거나 사람이 직접 일정·장소를 지시했을 때만 계산한다.
       (일반 잡담방·B2B 상담방에서 시드의 가능 일정·선호 장소 기본값이 카드에 뜨던 문제 — v69) */
    var schedScope = (kind === 'schedule') || (kind === 'general' && directive && (directive.kind === 'date' || directive.kind === 'place'));

    /* 2026-12-30 — 예산 상한(budget)과 협상·정정된 합계(total)를 따로 들고 간다.
       · budgetVal: 사람이 정한 예산 상한 — 초과하면 미결(삭감 협의)
       · totalVal : 대화 중 합의·정정된 분할 합계 — 금액·비교표·승인 카드의 금액(planAmount)을 이 값으로 갱신 */
    var budgetVal = (opts && opts.budget_value_krw !== null && opts.budget_value_krw !== undefined) ? Number(opts.budget_value_krw)
      : ((directive && directive.budget_value_krw !== undefined && directive.budget_value_krw !== null) ? Number(directive.budget_value_krw)
        : ((directive && directive.kind === 'budget') ? Number(directive.value) : null));
    var totalVal = (opts && opts.total_value_krw !== null && opts.total_value_krw !== undefined) ? Number(opts.total_value_krw)
      : ((directive && directive.total_value_krw !== undefined && directive.total_value_krw !== null) ? Number(directive.total_value_krw)
        : ((directive && directive.kind === 'total') ? Number(directive.value) : null));
    if (budgetVal !== null && !(budgetVal > 0)) budgetVal = null;
    if (totalVal !== null && !(totalVal > 0)) totalVal = null;
    var totalStatus = (opts && opts.total_status) ? opts.total_status : (totalVal !== null ? 'confirmed' : 'none');
    var totalCandidates = (opts && opts.total_candidates) ? opts.total_candidates.slice() : [];
    var amountUnclear = (totalStatus === 'needs_confirmation');

    if (budgetVal !== null) {
      participants = participants.map(function (p) { return JSON.parse(JSON.stringify(p)); });
      participants.forEach(function (p) {
        if (p.is_self) {
          var c = p.criteria;
          /* v69 — 예산 지시(예: "총예산 100만 원")는 예산 상한일 뿐 사전 승인 한도가 아니다.
             예전에는 승인 한도까지 예산으로 올려, 예산 이내면 승인 카드가 아예 뜨지 않았다. */
          c.budget_cap_krw = Math.max(parseInt(c.budget_cap_krw || 0, 10), budgetVal);
        }
      });
    }

    var approvals = [];
    var conflicts = [];
    var items = [];
    var votes = {};
    var withDates = [];

    function aid(p) { return p.internal_agent_id; }

    /* ---------- 1) 일정 ---------- */
    var dateState = null, dateValue = null, dateNote = '';
    if (schedScope) {
      withDates = participants.filter(function (p) { return p.criteria.allowed_dates && p.criteria.allowed_dates.length; });
      if (directive && directive.kind === 'date') {
        var dd = directive.value;
        votes = {};
        withDates.forEach(function (p) {
          p.criteria.allowed_dates.forEach(function (d) { (votes[d] = votes[d] || []).push(p); });
        });
        var supportersD = withDates.filter(function (p) { return p.criteria.allowed_dates.indexOf(dd) >= 0; });
        var exceptionsD = withDates.filter(function (p) { return supportersD.indexOf(p) < 0; });
        dateValue = dd;
        if (!withDates.length || !exceptionsD.length) {
          dateState = 'agreed';
          dateNote = '사람 직접 지시 · 전원 가능';
        } else {
          dateState = 'provisional';
          dateNote = '사람 직접 지시 · 기준 외: ' + exceptionsD.map(function (p) { return p.owner_name; }).join(', ');
          exceptionsD.forEach(function (p) {
            approvals.push({
              owner_agent_id: aid(p), owner_name: p.owner_name, kind: 'date',
              title: '일정 예외 승인 · ' + fmtDate(dd),
              reason: '사람 지시 일정 ' + fmtDate(dd) + ' — ' + p.owner_name + ' 기준 가능 일정은 ' +
                shortDates(p.criteria.allowed_dates) + '뿐 → 주인 승인 필요',
              amount_krw: null
            });
          });
        }
      } else if (withDates.length) {
        votes = {};
        withDates.forEach(function (p) {
          p.criteria.allowed_dates.forEach(function (d) { (votes[d] = votes[d] || []).push(p); });
        });
        var common = withDates[0].criteria.allowed_dates.slice();
        withDates.slice(1).forEach(function (p) {
          common = common.filter(function (d) { return p.criteria.allowed_dates.indexOf(d) >= 0; });
        });
        if (common.length) {
          var chosen = common.slice().sort()[0];
          dateState = 'agreed'; dateValue = chosen;
          dateNote = '참여 ' + withDates.length + '명 전원 가능';
        } else {
          var dkeys = Object.keys(votes).sort(function (a, b) {
            if (votes[a].length !== votes[b].length) return votes[b].length - votes[a].length;
            return a < b ? -1 : a > b ? 1 : 0;
          });
          var chosen2 = dkeys[0];
          var supporters2 = votes[chosen2];
          var exceptions2 = withDates.filter(function (p) { return supporters2.indexOf(p) < 0; });
          if (supporters2.length >= Math.max(2, Math.floor((n + 1) / 2)) && exceptions2.length > 0) {
            dateState = 'provisional'; dateValue = chosen2;
            dateNote = supporters2.length + '/' + withDates.length + '명 가능 · 기준 외: ' +
              exceptions2.map(function (p) { return p.owner_name; }).join(', ');
            exceptions2.forEach(function (p) {
              approvals.push({
                owner_agent_id: aid(p), owner_name: p.owner_name, kind: 'date',
                title: '일정 예외 승인 · ' + fmtDate(chosen2),
                reason: p.owner_name + ' 기준 가능 일정은 ' + shortDates(p.criteria.allowed_dates) + '뿐 — ' +
                  fmtDate(chosen2) + ' 진행은 주인 승인 필요',
                amount_krw: null
              });
            });
          } else {
            dateState = 'conflict'; dateValue = null;
            conflicts.push({
              kind: 'date', title: '일정 교집합 없음',
              detail: '가능 일정 교집합이 없습니다 — ' + withDates.map(function (p) {
                return p.owner_name + ': ' + shortDates(p.criteria.allowed_dates);
              }).join(' / '),
              owner_agent_id: null, owner_name: '참여자 공통'
            });
          }
        }
      }
      if (dateState) {
        items.push({ key: 'date', label: '일정', value: dateValue ? fmtDate(dateValue) : '미정', state: dateState, note: dateNote });
      }
    }

    /* ---------- 2) 장소 ---------- */
    var placeState = null, placeValue = null, placeNote = '';
    var venueOffer = null, venueOwner = null;
    if (schedScope) {
      if (directive && directive.kind === 'place') {
        var tok = directive.value;
        var exceptionsP = participants.filter(function (p) {
          return (p.criteria.preferred_place || '').indexOf(tok) < 0;
        });
        placeValue = tok;
        if (!exceptionsP.length) {
          placeState = 'agreed'; placeNote = '사람 직접 지시 · 전원 선호 일치';
        } else {
          placeState = 'provisional';
          placeNote = '사람 직접 지시 · 기준 외: ' + exceptionsP.map(function (p) { return p.owner_name; }).join(', ');
          exceptionsP.forEach(function (p) {
            approvals.push({
              owner_agent_id: aid(p), owner_name: p.owner_name, kind: 'place',
              title: '장소 예외 승인 · ' + tok,
              reason: "사람 지시 장소 '" + tok + "' — " + p.owner_name + ' 기준 선호 장소는 ' +
                "'" + p.criteria.preferred_place + "' → 주인 승인 필요",
              amount_krw: null
            });
          });
        }
      }
      for (var vi = 0; vi < participants.length; vi++) {
        var pv = participants[vi];
        var offv = pv.criteria.offer;
        if (offv && offv.venue && offerMatches(offv, topic)) { venueOffer = offv; venueOwner = pv; break; }
      }
      if (placeState) {
        /* 사람 직접 지시가 이미 장소를 정함 */
      } else if (venueOffer) {
        var vname = venueOffer.venue_name || venueOffer.item;
        var rawVt = venueOffer.venue_tokens || vname;
        var vtoks = Array.isArray(rawVt) ? rawVt : tokens(rawVt);
        var vtokens = [vname].concat(vtoks);
        var exceptionsV = participants.filter(function (p) {
          return !vtokens.some(function (t2) { return t2 && (p.criteria.preferred_place || '').indexOf(t2) >= 0; });
        });
        placeValue = vname;
        if (!exceptionsV.length) {
          placeState = 'agreed'; placeNote = '전원 선호 지역과 일치';
        } else {
          placeState = 'provisional';
          placeNote = '선호 장소 기준 외: ' + exceptionsV.map(function (p) { return p.owner_name; }).join(', ');
          exceptionsV.forEach(function (p) {
            approvals.push({
              owner_agent_id: aid(p), owner_name: p.owner_name, kind: 'place',
              title: '장소 예외 승인 · ' + vname,
              reason: p.owner_name + " 기준 선호 장소는 '" + p.criteria.preferred_place + "' — " + vname + ' 진행은 주인 승인 필요',
              amount_krw: null
            });
          });
        }
      } else {
        var vote = {};
        var vorder = [];
        participants.forEach(function (p) {
          tokens(p.criteria.preferred_place).forEach(function (t3) {
            if (!vote[t3]) { vote[t3] = []; vorder.push(t3); }
            vote[t3].push(p);
          });
        });
        if (vorder.length) {
          var inter = tokens(participants[0].criteria.preferred_place).slice();
          participants.slice(1).forEach(function (p) {
            var ptk = tokens(p.criteria.preferred_place);
            inter = inter.filter(function (t4) { return ptk.indexOf(t4) >= 0; });
          });
          var commonPl = null;
          if (inter.length) {
            commonPl = inter.slice().sort(function (a, b) { return vorder.indexOf(a) - vorder.indexOf(b); })[0];
          }
          if (commonPl) {
            placeState = 'agreed'; placeValue = commonPl; placeNote = '전원 공통';
          } else {
            var best = vorder.slice().sort(function (a, b) {
              if (vote[a].length !== vote[b].length) return vote[b].length - vote[a].length;
              return vorder.indexOf(a) - vorder.indexOf(b);
            })[0];
            var supportersPl = vote[best];
            var exceptionsPl = participants.filter(function (p) { return supportersPl.indexOf(p) < 0; });
            if (supportersPl.length >= Math.max(2, Math.floor((n + 1) / 2))) {
              placeState = 'provisional'; placeValue = best;
              placeNote = supportersPl.length + '/' + n + '명 지지 · 기준 외: ' +
                exceptionsPl.map(function (p) { return p.owner_name; }).join(', ');
              exceptionsPl.forEach(function (p) {
                approvals.push({
                  owner_agent_id: aid(p), owner_name: p.owner_name, kind: 'place',
                  title: '장소 예외 승인 · ' + best,
                  reason: p.owner_name + " 기준 선호 장소는 '" + p.criteria.preferred_place + "' — " + best + ' 진행은 주인 승인 필요',
                  amount_krw: null
                });
              });
            } else {
              placeState = 'conflict';
              conflicts.push({
                kind: 'place', title: '장소 합의 없음',
                detail: '선호 장소가 갈립니다 — ' + participants.map(function (p) {
                  return p.owner_name + ': ' + p.criteria.preferred_place;
                }).join(' / '),
                owner_agent_id: null, owner_name: '참여자 공통'
              });
            }
          }
        }
      }
      if (placeState) {
        items.push({ key: 'place', label: '장소', value: placeValue || '미정', state: placeState, note: placeNote });
      }
    }

    /* ---------- 3) 금액·예산·승인 한도 ---------- */
    var relevantOffers = participants.filter(function (p) {
      return p.criteria.offer && offerMatches(p.criteria.offer, topic);
    });
    var proposals = participants.filter(function (p) { return p.criteria.proposal_krw; });
    var planAmount = null, amountSource = null;
    if (proposals.length) {
      planAmount = proposals.reduce(function (s, p) { return s + Number(p.criteria.proposal_krw); }, 0);
      amountSource = 'proposal';
    } else if (relevantOffers.length) {
      var totalAmt = 0;
      relevantOffers.forEach(function (p) {
        var offm = p.criteria.offer;
        var mult = offm.unit === '1인당' ? n : 1;
        totalAmt += Number(offm.price_krw || 0) * mult;
      });
      planAmount = totalAmt;
      amountSource = 'offer';
    }
    /* 협상·정정된 합계가 있으면 옛 제안·견적 합계 대신 그 금액이 이번 조율의 금액이 된다. */
    if (totalVal !== null) {
      planAmount = totalVal;
      amountSource = 'negotiated';
    }
    /* v69 — 구조화한 합의 조건(품목 합계 / 숙박 추천안 총요금)이 있으면 그 금액이 이번 조율의 금액이다. */
    if (agreement) {
      if (agreement.kind === 'lodging' && agreement.plan_total_krw) {
        planAmount = Number(agreement.plan_total_krw); amountSource = 'agreement';
      } else if (agreement.kind === 'purchase' && agreement.total_krw) {
        planAmount = Number(agreement.total_krw); amountSource = 'agreement';
      }
    }
    /* 금액이 모호하면 옛 제안 금액을 그대로 붙이지 않고 "최신 금액 확인 필요"로 세운다. */
    if (amountUnclear) {
      planAmount = null;
      amountSource = 'unconfirmed';
      var candTxt = totalCandidates.length ? (' 금액 후보: ' + totalCandidates.map(won).join(' · ')) : '';
      conflicts.push({
        kind: 'amount_unconfirmed', title: '최신 금액 확인 필요',
        detail: '대화에 금액이 섞여 있어 옛 금액을 붙이지 않았습니다.' + candTxt + ' — 최신 합의 합계를 골라 다시 맞춰 주세요.',
        owner_agent_id: null, owner_name: '금액 확인'
      });
    }

    if (budgetVal !== null && planAmount !== null && planAmount > budgetVal) {
      conflicts.push({
        kind: 'budget_directive', title: '사람 지시 예산 초과',
        detail: '사람이 직접 정한 예산 ' + won(budgetVal) + ' 을 합의 합계 ' + won(planAmount) + ' 이 ' +
          won(planAmount - budgetVal) + ' 초과 — 삭감 협의 필요',
        owner_agent_id: null, owner_name: '사람 지시'
      });
    }

    var moneyState = null, moneyValue = null, moneyNote = '';
    var selfNoLimitApproval = false;
    if (planAmount !== null) {
      var overBudget = [];
      participants.forEach(function (p) {
        var cap = p.criteria.budget_cap_krw;
        var lim = p.criteria.approval_limit_krw;
        var hasCap = !(cap === null || cap === undefined);
        var hasLim = !(lim === null || lim === undefined);
        if (hasCap && planAmount > cap) {
          overBudget.push(p);
          conflicts.push({
            kind: 'budget', title: '예산 상한 초과',
            detail: '합계 ' + won(planAmount) + ' 이 ' + p.owner_name + ' 예산 상한 ' + won(cap) + ' 을 ' +
              won(planAmount - cap) + ' 초과 — 삭감·우선순위 조정 협의 필요',
            owner_agent_id: aid(p), owner_name: p.owner_name
          });
        } else if (hasLim && planAmount > lim) {
          approvals.push({
            owner_agent_id: aid(p), owner_name: p.owner_name, kind: 'money',
            title: '지출 승인 · ' + won(planAmount),
            reason: p.owner_name + ' 승인 한도 ' + won(lim) + ' 초과 (+' + won(planAmount - lim) + ') — 예산 상한 ' + won(cap) + ' 이내',
            amount_krw: Number(planAmount)
          });
        } else if (!hasLim && p.is_self) {
          /* v69 — 승인 한도가 미설정인 의장은 합의된 지출을 승인 카드로 확인한다.
             (예산 이내인 합의 합계도 승인/거절 버튼이 떠서 사람이 확정한다.) */
          var whySelf = p.owner_name + ' 승인 한도 미설정 — 합의 합계 ' + won(planAmount);
          if (budgetVal !== null) {
            if (planAmount <= budgetVal) whySelf += ' · 예산 ' + won(budgetVal) + ' 이내 (잔액 ' + won(budgetVal - planAmount) + ')';
            else whySelf += ' · 예산 ' + won(budgetVal) + ' ' + won(planAmount - budgetVal) + ' 초과';
          }
          if (agreement && agreement.kind === 'lodging') {
            whySelf += ' · ' + agreement.plan_label + ' 총요금 ' + won(planAmount) + ' (계산표와 일치';
            var altOp = null;
            (agreement.options || []).forEach(function (op) { if (op.key !== agreement.recommended) altOp = op; });
            if (altOp) whySelf += ' · ' + altOp.label + ' ' + altOp.title + ' ' + won(altOp.total_krw) + ' 가정 포함';
            whySelf += ') — 취소료율·객실 요금은 사장님 기준 확인 전 가정, 확정은 사장님 승인 후';
          } else if (agreement && agreement.kind === 'purchase') {
            whySelf += ' · 품목 ' + agreement.items.length + '건 합계 (비교표와 일치)';
          }
          whySelf += ' — 승인 시 조건 확정';
          selfNoLimitApproval = true;
          approvals.push({
            owner_agent_id: aid(p), owner_name: p.owner_name, kind: 'money',
            title: '지출 승인 · ' + won(planAmount),
            reason: whySelf,
            amount_krw: Number(planAmount)
          });
        }
      });
      var perPerson = null;
      relevantOffers.forEach(function (p) {
        var offp = p.criteria.offer;
        if (offp.unit === '1인당') perPerson = Number(offp.price_krw || 0);
      });
      if (perPerson !== null) {
        var caps = participants.filter(function (p) { return p.criteria.per_person_cap_krw; })
          .map(function (p) { return [p, p.criteria.per_person_cap_krw]; });
        if (caps.length) {
          var strict = caps.reduce(function (m, x) { return x[1] < m[1] ? x : m; }, caps[0]);
          if (perPerson > strict[1]) {
            conflicts.push({
              kind: 'per_person', title: '1인당 상한 초과',
              detail: '1인당 ' + won(perPerson) + ' 이 ' + strict[0].owner_name + ' 1인당 상한 ' + won(strict[1]) + ' 초과',
              owner_agent_id: aid(strict[0]), owner_name: strict[0].owner_name
            });
          }
        }
      }
      moneyState = approvals.some(function (a) { return a.kind === 'money'; }) ? 'approval' :
        ((overBudget.length || conflicts.some(function (c) { return c.kind === 'budget' || c.kind === 'per_person' || c.kind === 'budget_directive'; })) ? 'conflict' : 'agreed');
      moneyValue = won(planAmount);
      moneyNote = amountSource === 'proposal' ? '요청 합계' : ((amountSource === 'negotiated' || amountSource === 'agreement') ? '합의 합계(정정 반영)' : '견적 합계');
      if (moneyState === 'approval') moneyNote += (selfNoLimitApproval ? ' · 의장 승인 대기' : ' · 승인 한도 초과');
      else if (moneyState === 'conflict') moneyNote += ' · 예산 상한 초과';
      else if (moneyState === 'agreed') moneyNote += ' · 예산·승인 한도 이내';
      items.push({ key: 'budget', label: '금액·예산', value: moneyValue, state: moneyState, note: moneyNote });
      /* v69 — 예산 판정은 합의 합계(planAmount) 기준: 이내 + 잔액 / 초과 + 초과액 */
      if (budgetVal !== null) {
        if (planAmount <= budgetVal) {
          items.push({ key: 'budget_cap', label: '예산', value: won(budgetVal) + ' 이내', state: 'agreed',
            note: '합의 합계 ' + won(planAmount) + ' · 잔액 ' + won(budgetVal - planAmount) });
        } else {
          items.push({ key: 'budget_cap', label: '예산 초과', value: '+' + won(planAmount - budgetVal), state: 'conflict',
            note: '예산 ' + won(budgetVal) + ' · 합의 합계 ' + won(planAmount) + ' 기준 ' + won(planAmount - budgetVal) + ' 초과' });
        }
      }
      if (agreement && agreement.kind === 'purchase') {
        var purchBlocked = conflicts.some(function (x) { return x.kind === 'budget' || x.kind === 'per_person' || x.kind === 'budget_directive'; });
        items.push({ key: 'agreement', label: '합의 품목',
          value: agreement.items.map(function (it) { return it.label + ' ' + won(it.total_krw); }).join(' · '),
          state: purchBlocked ? 'conflict' : (approvals.some(function (a) { return a.kind === 'money'; }) ? 'approval' : 'agreed'),
          note: '품목별 합의 금액 · 합계 ' + won(planAmount) });
      } else if (agreement && agreement.kind === 'lodging') {
        var altOp2 = null;
        (agreement.options || []).forEach(function (op) { if (op.key !== agreement.recommended) altOp2 = op; });
        items.push({ key: 'agreement', label: '숙박 조율',
          value: agreement.plan_label + ' ' + won(agreement.plan_total_krw) + (altOp2 ? (' · ' + altOp2.label + ' ' + won(altOp2.total_krw) + '(가정)') : ''),
          state: 'provisional',
          note: agreement.remaining_people + '명 · ' + agreement.nights + '박' + (altOp2 ? (' · ' + altOp2.title + ' 요금·취소료는 가정') : '') });
      }
    } else {
      var pp = participants.filter(function (p) { return p.criteria.per_person_cap_krw; })
        .map(function (p) { return [p, p.criteria.per_person_cap_krw]; });
      if (amountUnclear) {
        items.push({
          key: 'budget', label: '금액·예산', value: '최신 금액 확인 필요', state: 'conflict',
          note: totalCandidates.length ? ('금액 후보 ' + totalCandidates.map(won).join(' · ') + ' — 카드에서 최신 합계를 선택') : '대화에서 최신 합의 합계를 확인해 주세요'
        });
      } else if (pp.length) {
        var strict2 = pp.reduce(function (m, x) { return x[1] < m[1] ? x : m; }, pp[0]);
        items.push({
          key: 'budget', label: '1인당 예산', value: won(strict2[1]) + ' 이하', state: 'agreed',
          note: strict2[0].owner_name + ' 기준이 가장 엄격'
        });
      }
    }

    /* ---------- 4) 비교표 행 ---------- */
    var compare = [];
    var moneyApprovals = approvals.filter(function (a) { return a.kind === 'money'; });
    var ownerApprovals = {};
    approvals.forEach(function (a) {
      if (!ownerApprovals[a.owner_agent_id]) ownerApprovals[a.owner_agent_id] = [];
      ownerApprovals[a.owner_agent_id].push(a);
    });
    var ownerConflicts = {};
    conflicts.forEach(function (c) {
      if (c.owner_agent_id) {
        if (!ownerConflicts[c.owner_agent_id]) ownerConflicts[c.owner_agent_id] = [];
        ownerConflicts[c.owner_agent_id].push(c);
      }
    });

    var budgetBlocked = conflicts.some(function (x) {
      return x.kind === 'budget' || x.kind === 'per_person' || x.kind === 'budget_directive';
    });
    function criteriaBits(c, showSchedule) {
      var bits = [];
      if (showSchedule) {
        if (c.allowed_dates && c.allowed_dates.length) bits.push('가능 ' + shortDates(c.allowed_dates));
        if (c.preferred_place) bits.push(c.preferred_place);
      }
      if (c.budget_cap_krw !== null && c.budget_cap_krw !== undefined) bits.push('예산 상한 ' + won(c.budget_cap_krw));
      if (c.approval_limit_krw !== null && c.approval_limit_krw !== undefined) bits.push('승인 한도 ' + won(c.approval_limit_krw));
      if (c.forbidden && c.forbidden.length) bits.push('금지 ' + c.forbidden.slice(0, 3).join('·'));
      return bits;
    }

    /* v69 — 구조화한 합의 조건 행(구매 품목 / 숙박 유지·변경안)을 비교표 앞에 붙인다. */
    var agreeRows = [];
    if (agreement && agreement.kind === 'purchase') {
      agreement.items.forEach(function (it, ix) {
        agreeRows.push({
          agent_id: 'agree_item_' + ix, owner: it.label, badge: '합의 품목', kind: 'agreement',
          item: (agreement.product ? agreement.product + ' ' : '') + numFmt(it.qty) + (it.unit || '개') + ' × ' + won(it.unit_price_krw),
          condition: it.note || '',
          amount: won(it.total_krw), amount_label: '소계',
          kvpairs: [['수량·단가', numFmt(it.qty) + (it.unit || '개') + ' × ' + won(it.unit_price_krw)], ['소계', won(it.total_krw)]],
          vat: '—', valid_until: '—', lead_time: '—',
          verdict: budgetBlocked ? '미결(예산 초과)' : '기준 내', tone: budgetBlocked ? 'bad' : 'ok'
        });
      });
      if (agreement.items.length >= 2) {
        var budgetCond = '';
        if (budgetVal !== null) {
          budgetCond = planAmount <= budgetVal
            ? ('예산 ' + won(budgetVal) + ' 이내 · 잔액 ' + won(budgetVal - planAmount))
            : ('예산 ' + won(budgetVal) + ' ' + won(planAmount - budgetVal) + ' 초과');
        }
        agreeRows.push({
          agent_id: 'agree_total', owner: '합계', badge: '합의 합계', kind: 'agreement',
          item: agreement.items.map(function (it) { return it.label; }).join(' + ') + ' 합계',
          condition: budgetCond,
          amount: won(planAmount), amount_label: '합계',
          kvpairs: [['합계', won(planAmount)]].concat(budgetCond ? [['예산', budgetCond]] : []),
          vat: '—', valid_until: '—', lead_time: '—',
          verdict: budgetBlocked ? '미결(예산 초과)' : '기준 내', tone: budgetBlocked ? 'bad' : 'ok'
        });
      }
    } else if (agreement && agreement.kind === 'lodging') {
      agreement.options.forEach(function (op) {
        var cancelTxt = op.cancel_unknown ? '사장님(숙소) 확인 후 확정' : (op.cancel_fee_krw ? (won(op.cancel_fee_krw) + (op.mode === 'change' ? '(가정)' : '')) : '0원');
        /* v70 — 1인당은 항상 최종 인원 기준으로만 계산하고 '가정'임을 밝힌다(4명 기준 1인당 10만 원 같은 오산 금지). */
        var ppNote = '(' + agreement.remaining_people + '명 기준·가정)';
        var condBits = ['취소료 ' + cancelTxt, '1인당 ' + won(op.per_person_krw) + ppNote];
        if (op.assumptions && op.assumptions.length) condBits.push(op.assumptions.join(' · '));
        agreeRows.push({
          agent_id: 'agree_opt_' + op.key, owner: op.label, badge: op.key === agreement.recommended ? '추천' : '대안', kind: 'agreement',
          item: op.title + ' · 방 배정 ' + op.room_plan,
          condition: condBits.join(' · '),
          amount: won(op.total_krw), amount_label: '총요금' + (op.mode === 'change' ? '(가정 포함)' : ''),
          kvpairs: [['총요금', won(op.total_krw)], ['취소료', cancelTxt], ['1인당', won(op.per_person_krw) + ppNote], ['방 배정', op.room_plan]],
          vat: '—', valid_until: '—', lead_time: '—',
          verdict: op.key === agreement.recommended ? '추천 · 계산표' : '가정 계산', tone: op.key === agreement.recommended ? 'ok' : 'warn'
        });
      });
    }

    participants.forEach(function (p) {
      var c = p.criteria;
      var off = offerMatches(c.offer, topic) ? c.offer : null;
      var mineAp = ownerApprovals[aid(p)] || [];
      var mineCf = ownerConflicts[aid(p)] || [];
      var row;
      if (off) {
        var price = Number(off.price_krw || 0);
        /* 합의·정정 합계가 있으면 견적 1곳일 때 그 금액을 합의 금액으로 표시한다(여러 곳이면 조건에 합계만 병기). */
        var showNegotiated = totalVal !== null && relevantOffers.length === 1;
        var eff = showNegotiated ? totalVal : price;
        var amount = amountUnclear ? '최신 금액 확인 필요' : (won(eff) + ((off.unit === '1인당' && !showNegotiated) ? ' / 1인' : ''));
        var cond = off.condition || '';
        if (amountUnclear) {
          cond = totalCandidates.length ? ('금액 후보 ' + totalCandidates.map(won).join(' · ')) : '대화에서 최신 합의 합계를 확인해 주세요';
        } else if (totalVal !== null) {
          if (showNegotiated && totalVal !== price) cond = '제시 ' + won(price) + ' → 합의 ' + won(totalVal) + (cond ? ' · ' + cond : '');
          else if (!showNegotiated) cond = '합의 합계 ' + won(totalVal) + (cond ? ' · ' + cond : '');
        }
        row = {
          agent_id: aid(p), owner: p.owner_name, badge: null, kind: 'offer', item: off.item,
          condition: cond, amount: amount,
          amount_label: amountUnclear ? '금액 확인' : (showNegotiated ? '합의 합계' : null),
          vat: off.vat_included ? '포함' : '별도',
          valid_until: off.valid_until || '—', lead_time: off.lead_time || '—'
        };
        if (amountUnclear) {
          row.verdict = '미결(금액 확인)'; row.tone = 'bad';
        } else if (mineCf.length || budgetBlocked) {
          row.verdict = '미결(예산 초과)'; row.tone = 'bad';
        } else if (mineAp.length || (moneyApprovals.length && relevantOffers.indexOf(p) >= 0)) {
          row.verdict = '주인 승인 필요'; row.tone = 'warn';
        } else {
          row.verdict = '기준 내'; row.tone = 'ok';
        }
      } else if (c.proposal_krw) {
        /* 제안 금액 참여자(예: 유진서 본부장) — 대화 중 합의·정정된 합계가 있으면 그 금액으로 비교표를 갱신한다. */
        var rawProp = Number(c.proposal_krw);
        var singleProp = proposals.length === 1;
        var propEff = (totalVal !== null && singleProp) ? totalVal : rawProp;
        var pcond = c.notes || '';
        if (amountUnclear) {
          pcond = totalCandidates.length ? ('금액 후보 ' + totalCandidates.map(won).join(' · ')) : '대화에서 최신 합의 합계를 확인해 주세요';
        } else if (totalVal !== null) {
          pcond = '제안 ' + won(rawProp) + ' → 합의 ' + won(totalVal) + (pcond ? ' · ' + pcond : '');
        }
        row = {
          agent_id: aid(p), owner: p.owner_name, badge: null, kind: 'proposal',
          item: criteriaBits(c, kind === 'schedule').join(' · '),
          condition: pcond,
          amount: amountUnclear ? '최신 금액 확인 필요' : won(propEff),
          amount_label: amountUnclear ? '금액 확인' : ((totalVal !== null && singleProp) ? '합의 합계' : '제안 금액'),
          vat: '—', valid_until: '—', lead_time: '—'
        };
        if (amountUnclear) { row.verdict = '미결(금액 확인)'; row.tone = 'bad'; }
        else if (mineCf.length || budgetBlocked) { row.verdict = '미결(예산 초과)'; row.tone = 'bad'; }
        else if (mineAp.length || moneyApprovals.length) { row.verdict = '주인 승인 필요'; row.tone = 'warn'; }
        else { row.verdict = '기준 내'; row.tone = 'ok'; }
      } else if (kind === 'schedule' && !agreement) {
        var bits = criteriaBits(c, true);
        row = {
          agent_id: aid(p), owner: p.owner_name, badge: null, kind: 'criteria', item: bits.join(' · '),
          condition: c.notes || '',
          amount: (c.approval_limit_krw !== null && c.approval_limit_krw !== undefined) ? won(c.approval_limit_krw) : '—',
          vat: '—', valid_until: '—', lead_time: '—'
        };
        if (mineCf.length) { row.verdict = '미결(기준 충돌)'; row.tone = 'bad'; }
        else if (mineAp.length) { row.verdict = '주인 승인 필요'; row.tone = 'warn'; }
        else { row.verdict = '기준 내'; row.tone = 'ok'; }
      } else {
        /* v69 — 대화와 무관한 시드 기준 행은 비교표에 넣지 않는다(품목·견적·제안 행만). */
        return;
      }
      compare.push(row);
    });
    if (agreeRows.length) compare = agreeRows.concat(compare);

    /* ---------- 5) 판정 ---------- */
    var noTerms = (!agreement && planAmount === null && !approvals.length && !conflicts.length &&
      !compare.length && !(directive && directive.kind !== 'note'));
    if (noTerms) {
      /* 대화로 합의된 조건이 없으면 시드 기본값 대신 '합의 없음'으로 보여 준다. */
      items.push({ key: 'agreement', label: '합의', value: '합의 없음', state: 'none', note: '대화에서 합의된 조건이 아직 없습니다' });
    }
    var verdict;
    if (approvals.length) verdict = 'pending';
    else if (conflicts.length) verdict = 'conflict';
    else if (noTerms) verdict = 'none';
    else verdict = 'agreed';

    var headBits = [];
    items.forEach(function (it) {
      if (it.state === 'agreed' || it.state === 'provisional' || it.state === 'approval') headBits.push(it.value);
    });
    var tail;
    if (verdict === 'pending') tail = '승인 대기 ' + approvals.length + '건';
    else if (verdict === 'conflict') tail = '미결 ' + conflicts.length + '건';
    else if (verdict === 'none') tail = '합의 없음';
    else tail = '합의 완료';
    var headline = (headBits.length ? headBits.join(' · ') + ' — ' : '') + tail;
    var verdictLabel = verdict === 'pending' ? '승인 대기 ' + approvals.length + '건' :
      verdict === 'conflict' ? '미결 ' + conflicts.length + '건' : (verdict === 'none' ? '합의 없음' : '합의 완료');

    var votesCount = {};
    Object.keys(votes).forEach(function (d) { votesCount[d] = votes[d].length; });

    return {
      kind: kind, verdict: verdict, verdict_label: verdictLabel,
      headline: headline, headline_core: headBits.join(' · '),
      items: items, compare: compare, conflicts: conflicts, approvals: approvals,
      plan_amount_krw: planAmount,
      negotiated_total_krw: totalVal,
      negotiation_status: totalStatus,
      negotiation_candidates: totalCandidates,
      agreement: agreement,
      relevant_offer_agent_ids: relevantOffers.map(function (p) { return aid(p); }),
      votes: votesCount,
      credit_preview: creditPreview(compare, approvals)
    };
  }

  /* ------------------------------------------------------------------ */
  /* 대화 타임라인 (결정론 템플릿)                                        */
  /* ------------------------------------------------------------------ */
  function declaration(p) {
    var c = p.criteria;
    var bits = [];
    if (c.allowed_dates && c.allowed_dates.length) bits.push('가능 일정 ' + shortDates(c.allowed_dates));
    if (c.preferred_place) bits.push('장소 ' + String(c.preferred_place) + ' 선호');
    if (c.budget_cap_krw !== null && c.budget_cap_krw !== undefined) bits.push('예산 상한 ' + won(c.budget_cap_krw));
    if (c.approval_limit_krw !== null && c.approval_limit_krw !== undefined) bits.push('승인 한도 ' + won(c.approval_limit_krw));
    if (c.per_person_cap_krw !== null && c.per_person_cap_krw !== undefined) bits.push('1인당 상한 ' + won(c.per_person_cap_krw));
    var off = c.offer;
    if (c.proposal_krw && !(off && Number(off.price_krw || 0) === Number(c.proposal_krw))) {
      bits.push('제안 금액 ' + won(c.proposal_krw));
    }
    if (c.forbidden && c.forbidden.length) bits.push('금지: ' + c.forbidden.join('·'));
    if (c.notes) bits.push('메모: ' + String(c.notes));
    var line = '「' + p.owner_name + ' ' + (p.owner_title || '') + '」 전용 내부 AI입니다. 주인 기준만 말씀드립니다 — ' + bits.join(', ') + '.';
    if (off) {
      line += ' 제시 견적: ' + off.item + ' ' + won(off.price_krw) + (off.unit === '1인당' ? '/1인' : '') +
        ' · 부가세 ' + (off.vat_included ? '포함' : '별도') + ' · 유효기간 ' + off.valid_until +
        ' · 납기 ' + off.lead_time + ' · 조건: ' + off.condition + '.';
    }
    return line;
  }

  function approvalLine(a, participantsById) {
    var owner = a.owner_name;
    if (a.kind === 'money') {
      return '[주인 승인 항목] ' + a.title + ' — ' + a.reason + '. 제 승인 한도 밖이라 제 판단으로 확정하지 않고 ' + owner + ' 님께 올립니다.';
    }
    if (a.kind === 'date') {
      return '[주인 승인 항목] ' + a.title + ' — ' + a.reason + '. 제 기준 밖 일정이라 ' + owner + ' 님 승인 없이는 확정하지 않습니다.';
    }
    if (a.kind === 'place') {
      return '[주인 승인 항목] ' + a.title + ' — ' + a.reason + '. ' + owner + ' 님 승인 없이는 확정하지 않습니다.';
    }
    return '[주인 승인 항목] ' + a.title + ' — ' + a.reason;
  }

  function cleanNote(note) {
    return String(note || '').replace(/사람 직접 지시 · /g, '');
  }

  function crosscheckLines(participants, ev, topic) {
    var lines = [];
    var items = {};
    (ev.items || []).forEach(function (it) { items[it.key] = it; });
    participants.forEach(function (p) {
      var c = p.criteria;
      var mine = [];
      var d = items.date;
      if (d && d.state === 'agreed' && d.value) {
        mine.push('일정 ' + d.value + ' — 제 가능 일정에 있어 전원 합의됩니다');
      } else if (d && d.state === 'provisional' && d.value) {
        var allowed = (c.allowed_dates || []).some(function (x) { return fmtDate(x) === d.value; });
        if (allowed) mine.push('일정 ' + d.value + '은 제 가능 일정에 있고, 기준 외 참여자(' + cleanNote(d.note) + ')는 주인 승인이 필요합니다');
        else mine.push('일정 ' + d.value + '은 제 가능 일정(' + shortDates(c.allowed_dates) + ') 밖이라 주인 승인 항목입니다');
      } else if (d && d.state === 'conflict') {
        mine.push('가능 일정 교집합이 없습니다 — 일정은 미결로 둡니다');
      }
      var pl = items.place;
      if (pl && pl.value) {
        var inpref = (c.preferred_place || '').indexOf(pl.value) >= 0;
        if (pl.state === 'agreed') mine.push("장소 '" + pl.value + "' — 제 선호 장소 안입니다");
        else if (pl.state === 'provisional') {
          mine.push("장소 '" + pl.value + "'은 제 선호 장소(" + (inpref ? '안' : '밖') + ")입니다" + (inpref ? '' : ' — 주인 승인 항목으로 올립니다'));
        } else {
          mine.push("장소 '" + pl.value + "' — " + cleanNote(pl.note));
        }
      }
      var off = c.offer;
      if (off && offerMatches(off, topic)) {
        mine.push('제 견적은 ' + off.item + ' ' + won(off.price_krw) + (off.unit === '1인당' ? '/1인' : '') +
          '(부가세 ' + (off.vat_included ? '포함' : '별도') + ', 유효기간 ' + off.valid_until + ', 납기 ' + off.lead_time + ')입니다');
      }
      var money = items.budget;
      if (money) {
        var moneyOwners = (ev.approvals || []).filter(function (a) { return a.kind === 'money'; })
          .map(function (a) { return a.owner_agent_id; });
        var limTxt = (c.approval_limit_krw !== null && c.approval_limit_krw !== undefined) ? won(c.approval_limit_krw) : '없음';
        if (money.state === 'approval') {
          if (moneyOwners.indexOf(p.internal_agent_id) >= 0) mine.push(money.value + ' — 제 승인 한도(' + limTxt + ') 밖이라 주인 승인 항목입니다');
          else mine.push(money.value + ' — 제 승인 한도(' + limTxt + ') 이내입니다');
        } else if (money.state === 'conflict') {
          mine.push(money.value + ' — 예산 상한을 초과해 미결로 둡니다');
        } else if (money.state === 'agreed') {
          mine.push(money.value + ' — 예산·승인 한도 이내입니다');
        }
      }
      if (mine.length) lines.push([p, '교차 확인했습니다 — ' + mine.join('. ') + '.']);
    });
    return lines;
  }

  function directiveReactions(participants, directive) {
    var kind = directive.kind;
    var val = directive.value;
    var lines = [];
    participants.forEach(function (p) {
      var c = p.criteria;
      var txt = null;
      if (kind === 'date') {
        var ok = (c.allowed_dates || []).indexOf(val) >= 0;
        if (ok) txt = '사람 지시 일정 ' + fmtDate(val) + ' 확인 — 제 기준 가능 일정에 있어 그대로 진행할 수 있습니다.';
        else txt = '사람 지시 일정 ' + fmtDate(val) + ' 확인 — 제 기준 가능 일정(' + shortDates(c.allowed_dates) + ') 밖이라 주인 승인 항목으로 올립니다.';
      } else if (kind === 'budget') {
        if (p.is_self) txt = '사람(주인) 직접 지시 예산 ' + won(val) + ' 확인 — 제 승인 한도를 그 금액으로 올려 반영했습니다.';
        else {
          var lim = c.approval_limit_krw;
          txt = '사람 지시 예산 ' + won(val) + ' 확인 — 제 기준(승인 한도 ' + (lim !== null && lim !== undefined ? won(lim) : '없음') + ')은 그대로 유지하고 다시 계산했습니다.';
        }
      } else if (kind === 'total') {
        txt = '사람 지시 합의 합계 ' + won(val) + ' 확인 — 제안·견적 금액을 이 합계로 다시 맞춰 반영했습니다.';
      } else if (kind === 'place') {
        var pref = c.preferred_place || '';
        if (pref.indexOf(val) >= 0) txt = "사람 지시 장소 '" + val + "' 확인 — 제 선호 장소와 일치해 그대로 진행할 수 있습니다.";
        else txt = "사람 지시 장소 '" + val + "' 확인 — 제 선호 장소('" + pref + "') 밖이라 주인 승인 항목으로 올립니다.";
      }
      if (txt !== null) lines.push([p, txt]);
    });
    return lines;
  }

  function criteriaBrief(c) {
    var bits = [];
    if (c.allowed_dates && c.allowed_dates.length) bits.push('가능 ' + shortDates(c.allowed_dates));
    if (c.preferred_place) bits.push(c.preferred_place);
    if (c.budget_cap_krw !== null && c.budget_cap_krw !== undefined) bits.push('예산 상한 ' + won(c.budget_cap_krw));
    if (c.approval_limit_krw !== null && c.approval_limit_krw !== undefined) bits.push('승인 한도 ' + won(c.approval_limit_krw));
    return bits.join(', ') || '제한 없음';
  }

  function buildTimeline(room, participants, ev, opts) {
    opts = opts || {};
    var notes = opts.notes, changes = opts.changes, runSeq = opts.run_seq || 1;
    var generator = opts.generator, directive = opts.directive;
    var out = [];
    var n = participants.length;
    var names = participants.map(function (p) { return p.owner_name; }).join(', ');

    if (runSeq === 1) {
      out.push({
        speaker_kind: 'system', agent_id: null, badge: '시스템', owner_name: null,
        text: '방이 열렸습니다 · 주제 「' + room.topic + '」 · 참여 내부 AI ' + n + '명(' + names + '). ' +
          '각자 자기 주인 기준만 갖고 입장합니다 — 서로의 기준·기억은 보이지 않습니다(1:1 격리). ' +
          '사람(' + (room.created_by || '이영도') + ')도 방에 함께 입장해 있습니다 — 조율 중 [직접 말하기]로 끼어들면 내부 AI들이 바로 반영합니다.'
      });
      out.push({
        speaker_kind: 'human', agent_id: null, badge: '사람', owner_name: room.created_by || '이영도',
        text: '「' + room.topic + '」 방을 열었습니다. 참여: ' + names
      });
    } else {
      out.push({
        speaker_kind: 'system', agent_id: null, badge: '시스템', owner_name: null,
        text: '기준 변경 후 재조율 #' + runSeq + ' — 이전 조율안은 폐기하고 현재 기준으로 다시 맞춥니다.'
      });
      if (changes && changes.length) {
        var byOwner = {};
        var order = [];
        changes.forEach(function (ch) {
          if (!byOwner[ch.owner_name]) { byOwner[ch.owner_name] = []; order.push(ch.owner_name); }
          byOwner[ch.owner_name].push(ch);
        });
        order.forEach(function (own) {
          var txt = byOwner[own].map(function (x) {
            return (FIELD_LABELS[x.field] || x.field) + ' ' + x.before + ' → ' + x.after;
          }).join('; ');
          out.push({
            speaker_kind: 'human', agent_id: null, badge: '사람', owner_name: room.created_by || '이영도',
            text: own + ' 내부 AI의 기준을 수정했습니다 — ' + txt
          });
        });
      }
    }

    /* 1라운드: 각 내부 AI 기준 선언 */
    participants.forEach(function (p) {
      out.push({
        speaker_kind: 'agent', agent_id: p.internal_agent_id, badge: null, owner_name: p.owner_name,
        text: declaration(p), generator: generator || 'sim'
      });
    });

    /* 2라운드: 교차 확인 */
    if (n <= 5) {
      crosscheckLines(participants, ev, room.topic || '').forEach(function (pair) {
        out.push({
          speaker_kind: 'agent', agent_id: pair[0].internal_agent_id, badge: null, owner_name: pair[0].owner_name,
          text: pair[1], generator: generator || 'sim'
        });
      });
    } else {
      var agreed = (ev.items || []).filter(function (it) { return it.state === 'agreed' || it.state === 'provisional'; });
      var bits = agreed.map(function (it) { return it.label + ' ' + it.value + '(' + it.note + ')'; }).join('; ');
      out.push({
        speaker_kind: 'system', agent_id: null, badge: '시스템', owner_name: null,
        text: n + '명 기준 교차 확인 완료 — ' + (bits || '공통 합의 항목 없음') + '. ' +
          '충돌 ' + (ev.conflicts || []).length + '건 · 주인 승인 필요 ' + (ev.approvals || []).length + '건.'
      });
    }

    /* 3라운드: 사람(주인) 직접 말하기 */
    if (notes && notes.length) {
      var last = notes[notes.length - 1];
      out.push({
        speaker_kind: 'human', agent_id: null, badge: '사람', owner_name: room.created_by || '이영도',
        text: last.text
      });
      if (directive && (directive.kind === 'date' || directive.kind === 'budget' || directive.kind === 'total' || directive.kind === 'place')) {
        out.push({
          speaker_kind: 'system', agent_id: null, badge: '시스템', owner_name: null,
          text: '사람 직접 발언 반영 — ' + directive.label + '을(를) 이번 조율 조건에 넣고 내부 AI들이 다시 맞춥니다.'
        });
        directiveReactions(participants, directive).forEach(function (pair) {
          out.push({
            speaker_kind: 'agent', agent_id: pair[0].internal_agent_id, badge: null, owner_name: pair[0].owner_name,
            text: pair[1], generator: generator || 'sim'
          });
        });
      } else {
        participants.forEach(function (p) {
          out.push({
            speaker_kind: 'agent', agent_id: p.internal_agent_id, badge: null, owner_name: p.owner_name,
            text: '사람 메모 확인했습니다 — 「' + last.text + '」. 제 주인 기준(' + criteriaBrief(p.criteria) + ') 범위에서 반영 가능한지 다시 맞춰 보겠습니다.',
            generator: generator || 'sim'
          });
        });
      }
    }

    /* 4라운드: 주인 승인 필요 항목 */
    var pby = {};
    participants.forEach(function (p) { pby[p.internal_agent_id] = p; });
    (ev.approvals || []).forEach(function (a) {
      out.push({
        speaker_kind: 'agent', agent_id: a.owner_agent_id, badge: null, owner_name: a.owner_name,
        text: approvalLine(a, pby), generator: generator || 'sim'
      });
    });

    /* 5라운드: 미결(충돌) */
    (ev.conflicts || []).forEach(function (cf) {
      var p = cf.owner_agent_id ? pby[cf.owner_agent_id] : null;
      var who = p ? p.owner_name : '참여 내부 AI';
      out.push({
        speaker_kind: 'agent', agent_id: cf.owner_agent_id || null, badge: null, owner_name: who,
        text: '[미결] ' + cf.title + ' — ' + cf.detail + '. 이건 합의로 적지 않고 주인 확인 항목으로 남깁니다.',
        generator: generator || 'sim'
      });
    });

    /* 마무리 요약 */
    var good = (ev.items || []).filter(function (it) { return it.state === 'agreed' || it.state === 'provisional'; });
    var agreedTxt = good.map(function (it) { return it.label + ' ' + it.value; }).join('; ') || '없음';
    var closeText = '조율 정리 — 합의: ' + agreedTxt + '. 미결(충돌): ' + (ev.conflicts || []).length + '건' +
      ((ev.conflicts || []).length ? ' (' + ev.conflicts.map(function (c) { return c.title; }).join('; ') + ')' : '') +
      '. 주인 승인 필요: ' + (ev.approvals || []).length + '건' +
      ((ev.approvals || []).length ? ' (' + ev.approvals.map(function (a) { return a.owner_name + ' — ' + a.title; }).join('; ') + ')' : '') +
      '. 이 카드는 사전 조율 기록이며 계약·발주가 아닙니다.';
    out.push({ speaker_kind: 'system', agent_id: null, badge: '시스템', owner_name: null, text: closeText });
    return out;
  }

  function criteriaDiff(oldC, newC, ownerName) {
    var out = [];
    ['budget_cap_krw', 'per_person_cap_krw', 'approval_limit_krw', 'allowed_dates',
      'preferred_place', 'forbidden', 'notes', 'proposal_krw'].forEach(function (k) {
      var a = oldC ? oldC[k] : undefined, b = newC ? newC[k] : undefined;
      if (a === undefined) a = null;
      if (b === undefined) b = null;
      if (JSON.stringify(a) === JSON.stringify(b)) return;
      var fa, fb;
      if (k === 'budget_cap_krw' || k === 'per_person_cap_krw' || k === 'approval_limit_krw' || k === 'proposal_krw') {
        fa = a !== null ? won(a) : '없음';
        fb = b !== null ? won(b) : '없음';
      } else if (k === 'allowed_dates') {
        fa = shortDates(a || []);
        fb = shortDates(b || []);
      } else if (k === 'forbidden' || k === 'notes') {
        fa = Array.isArray(a) ? a.join(', ') : (a || '없음');
        fb = Array.isArray(b) ? b.join(', ') : (b || '없음');
      } else {
        fa = String(a || '없음');
        fb = String(b || '없음');
      }
      out.push({ owner_name: ownerName, field: k, before: fa, after: fb });
    });
    return out;
  }

  global.AICREngine = {
    SEED: SEED,
    LEGAL_NOTICE: LEGAL_NOTICE,
    SOURCE_NOTICE: SOURCE_NOTICE,
    PROTO_NOTICE: PROTO_NOTICE,
    SELF_AGENT_ID: SELF_AGENT_ID,
    SELF_OWNER: SELF_OWNER,
    STAGES: STAGES,
    FIELD_LABELS: FIELD_LABELS,
    won: won,
    fmtDate: fmtDate,
    shortDates: shortDates,
    criteriaHash: criteriaHash,
    pyJson: pyJson,
    sha256Hex: sha256Hex,
    classifyTopic: classifyTopic,
    offerMatches: offerMatches,
    parseDirective: parseDirective,
    parseNotes: parseNotes,
    extractNegotiation: extractNegotiation,
    parseAgreement: parseAgreement,
    parseLodgingThread: parseLodgingThread,
    lineItemPairs: lineItemPairs,
    placeTokensOf: placeTokensOf,
    creditPreview: creditPreview,
    CREDIT_PREVIEW_RATES: CREDIT_PREVIEW_RATES,
    CREDIT_UNIT_KRW_EST: CREDIT_UNIT_KRW_EST,
    CREDIT_PREVIEW_NOTE: CREDIT_PREVIEW_NOTE,
    CREDIT_PREVIEW_HOME: CREDIT_PREVIEW_HOME,
    evaluate: evaluate,
    buildTimeline: buildTimeline,
    criteriaDiff: criteriaDiff,
    buildAgentContext: buildAgentContext,
    isolationViolations: isolationViolations
  };
})(typeof window !== 'undefined' ? window : this);
