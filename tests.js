// 아주 작은 테스트 도구: test(번호와 이름, 함수) / assert(조건, 설명)
const results = [];
function group(name) { results.push({ group: name }); }
function test(name, fn) {
  try { fn(); results.push({ name, ok: true }); }
  catch (e) { results.push({ name, ok: false, msg: e.message }); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || "조건이 거짓입니다"); }
function assertThrows(fn, msg) {
  let threw = false;
  try { fn(); } catch (e) { threw = true; }
  if (!threw) throw new Error(msg || "예외가 발생해야 합니다");
}

function makePages(n) {
  const ids = ["home", "about", "learning", "projects", "contact", "extra"];
  return ids.slice(0, n).map((id, i) =>
    new Page({ id, label: "p" + i, theme: id === "contact" ? "yellow" : "navy" }));
}

// ───────────────── 페이지 넘김 ─────────────────
group("페이지 넘김 (PageNavigator)");

test("T1 [정상] next()로 0→1 이동, 알림 1번", () => {
  const nav = new PageNavigator(makePages(5));
  let calls = 0;
  nav.onChange(() => calls++);
  assert(nav.next() === true, "next()가 true여야 함");
  assert(nav.index === 1, "index가 1이어야 함");
  assert(calls === 1, "알림이 1번이어야 함");
});

test("T2 [경계] 첫 페이지에서 prev() → 거부, 위치·알림 그대로", () => {
  const nav = new PageNavigator(makePages(5));
  let calls = 0;
  nav.onChange(() => calls++);
  assert(nav.prev() === false, "prev()가 false여야 함");
  assert(nav.index === 0 && calls === 0, "위치 0, 알림 0이어야 함");
});

test("T3 [경계] 마지막 페이지에서 next() → 거부, 위치 그대로", () => {
  const nav = new PageNavigator(makePages(5));
  nav.goTo(4);
  assert(nav.next() === false, "next()가 false여야 함");
  assert(nav.index === 4, "index가 4로 유지되어야 함");
  assert(nav.hasNext() === false, "hasNext()가 false여야 함");
});

test("T4 [잘못된 요청] goTo(99), goTo(-1), goTo(1.5), goTo('2') → 모두 거부, 기존 위치 유지", () => {
  const nav = new PageNavigator(makePages(5));
  nav.goTo(2);
  [99, -1, 1.5, "2", null, undefined].forEach(bad => {
    assert(nav.goTo(bad) === false, `goTo(${String(bad)})가 false여야 함`);
  });
  assert(nav.index === 2, "index가 2로 유지되어야 함");
});

test("T5 [정상/잘못된 요청] goToId('contact') 성공, 없는 id는 거부", () => {
  const nav = new PageNavigator(makePages(5));
  assert(nav.goToId("contact") === true && nav.index === 4, "contact(4)로 이동");
  assert(nav.goToId("nope") === false && nav.index === 4, "없는 id는 거부, 4 유지");
});

test("T6 [잘못된 데이터] 페이지 0개·id 중복·빈 label·없는 테마 → 생성 거부", () => {
  assertThrows(() => new PageNavigator([]), "빈 배열 거부");
  assertThrows(() => new PageNavigator([new Page({ id: "a", label: "A" }), new Page({ id: "a", label: "B" })]), "중복 id 거부");
  assertThrows(() => new Page({ id: "x", label: "  " }), "빈 label 거부");
  assertThrows(() => new Page({ id: "x", label: "X", theme: "red" }), "없는 테마 거부");
});

test("T7 [상태 유지] pages 배열을 바깥에서 바꿔도 Navigator는 영향 없음, current는 직접 수정 불가", () => {
  const nav = new PageNavigator(makePages(5));
  const copy = nav.pages;
  copy.length = 0;
  assert(nav.count === 5, "count가 5로 유지되어야 함");
  try { nav.index = 3; } catch (e) { /* getter만 있으므로 무시되거나 예외 */ }
  assert(nav.index === 0, "index를 바깥에서 바꿀 수 없어야 함");
});

test("T8 [확장] 페이지 6개로 늘려도 같은 규칙으로 동작", () => {
  const nav = new PageNavigator(makePages(6));
  assert(nav.goTo(5) === true && nav.hasNext() === false, "6번째 페이지가 마지막");
  assert(nav.goTo(6) === false && nav.index === 5, "범위 밖은 거부");
});

// ───────────────── 화면 연결 ─────────────────
group("화면 연결 (NavigationView)");

function buildSandbox(pages) {
  const box = document.getElementById("sandbox");
  box.replaceChildren();
  pages.forEach(p => { const s = document.createElement("section"); s.id = p.id; box.appendChild(s); });
  const els = {};
  ["menu", "dots"].forEach(k => { els[k] = document.createElement("div"); box.appendChild(els[k]); });
  ["prev", "next"].forEach(k => { els[k] = document.createElement("button"); box.appendChild(els[k]); });
  els.themeRoot = document.createElement("div");
  return els;
}

test("T9 [정상] '다음' 버튼 클릭 → 해당 섹션만 active, 메뉴·점·버튼 상태 갱신", () => {
  const pages = makePages(5);
  const els = buildSandbox(pages);
  const nav = new PageNavigator(pages);
  const view = new NavigationView(nav, els);
  view.render();
  assert(els.prev.disabled === true, "첫 페이지에서 이전 버튼 비활성");
  els.next.click();
  const active = [...document.querySelectorAll("#sandbox section.active")].map(s => s.id);
  assert(active.length === 1 && active[0] === "about", "about 섹션만 active여야 함: " + active);
  assert(els.menu.children[1].getAttribute("aria-current") === "page", "메뉴 2번째가 현재 표시");
  assert(els.dots.children[1].classList.contains("on"), "점 2번째 on");
  assert(els.prev.disabled === false, "이전 버튼 활성화");
});

test("T10 [정상] 메뉴로 contact 이동 시 테마 yellow, 다시 나가면 navy", () => {
  const pages = makePages(5);
  const els = buildSandbox(pages);
  const nav = new PageNavigator(pages);
  const view = new NavigationView(nav, els);
  view.render();
  els.menu.children[4].click();
  assert(els.themeRoot.dataset.theme === "yellow", "contact에서는 yellow");
  assert(els.next.disabled === true, "마지막 페이지에서 다음 버튼 비활성");
  els.prev.click();
  assert(els.themeRoot.dataset.theme === "navy", "나가면 navy");
});

test("T11 [잘못된 데이터] 페이지 데이터에 있는데 HTML 섹션이 없으면 바로 오류", () => {
  const pages = makePages(5);
  const els = buildSandbox(pages.slice(0, 4)); // contact 섹션 누락
  assertThrows(() => new NavigationView(new PageNavigator(pages), els), "섹션 누락 시 예외");
});

// ───────────────── 프로젝트 ─────────────────
group("프로젝트 (Project / ProjectCatalog / ProjectListView)");

const valid = { title: "테스트 프로젝트", description: "설명", start: "2026-09", end: "2026-12", tags: ["Web", "Web", "JS"] };

test("T12 [정상] 올바른 데이터로 Project 생성, 기간 표시, 태그 중복 제거", () => {
  const p = new Project(valid);
  assert(p.periodLabel() === "2026.09 ~ 2026.12", "기간: " + p.periodLabel());
  assert(p.tags.length === 2 && p.hasTag("JS"), "태그 중복 제거");
  assert(new Project({ title: "진행", start: "2026-12" }).periodLabel() === "2026.12 ~ 진행 중", "진행 중 표시");
});

test("T13 [필수 정보 누락] 제목이 비었거나 공백뿐이면 생성 거부", () => {
  assertThrows(() => new Project({ ...valid, title: "" }));
  assertThrows(() => new Project({ ...valid, title: "   " }));
  assertThrows(() => new Project({ ...valid, title: undefined }));
});

test("T14 [잘못된 데이터] 종료일이 시작일보다 빠르면 거부 (같은 달은 허용)", () => {
  assertThrows(() => new Project({ ...valid, start: "2026-12", end: "2026-09" }));
  new Project({ ...valid, start: "2026-12", end: "2026-12" });
});

test("T15 [잘못된 데이터] 날짜 형식 오류(2026-13, 2026/12, 202612) 거부", () => {
  ["2026-13", "2026/12", "202612", ""].forEach(bad =>
    assertThrows(() => new Project({ ...valid, start: bad }), "start=" + bad));
});

test("T16 [상태 유지] 만든 Project는 바꿀 수 없음(freeze)", () => {
  const p = new Project(valid);
  assert(Object.isFrozen(p) && Object.isFrozen(p.tags), "객체와 태그 배열이 freeze 상태");
  try { p.title = ""; } catch (e) { }
  assert(p.title === "테스트 프로젝트", "제목이 그대로여야 함");
});

test("T17 [잘못된 요청] 같은 제목 중복 등록 거부, 기존 목록 유지", () => {
  const c = new ProjectCatalog();
  c.add(new Project(valid));
  assertThrows(() => c.add(new Project({ ...valid, title: "  테스트 프로젝트 " })));
  assert(c.size === 1, "size가 1로 유지");
});

test("T18 [경계] 데이터 중 잘못된 항목만 제외하고 나머지는 정상 등록", () => {
  const { catalog, errors } = ProjectCatalog.fromData([
    valid,
    { ...valid, title: "" },                 // 제목 없음
    { ...valid, title: "B", start: "2026-12", end: "2026-01" }, // 기간 오류
    { ...valid, title: "C", start: "2026-11" }
  ]);
  assert(catalog.size === 2, "정상 2개 등록, 실제: " + catalog.size);
  assert(errors.length === 2 && errors[0].index === 1 && errors[1].index === 2, "오류 2개(1번, 2번)");
});

test("T19 [상태 유지] list()는 최신순 복사본, 받은 배열을 바꿔도 원본 유지", () => {
  const { catalog } = ProjectCatalog.fromData([
    { title: "old", start: "2025-03" }, { title: "new", start: "2026-12" }, { title: "mid", start: "2026-05" }
  ]);
  const list = catalog.list();
  assert(list.map(p => p.title).join() === "new,mid,old", "최신순: " + list.map(p => p.title));
  list.length = 0;
  assert(catalog.size === 3 && catalog.list().length === 3, "원본 3개 유지");
});

test("T20 [경계] 빈 목록이면 '아직 등록된 프로젝트가 없어요.' 표시", () => {
  const box = document.createElement("div");
  new ProjectListView(box).render(new ProjectCatalog().list());
  assert(box.textContent.includes("아직 등록된 프로젝트가 없어요."), "빈 목록 안내 문구");
});

test("T21 [정상/확장] 프로젝트 3개 → 카드 3개, 태그에 HTML 문자가 있어도 글자 그대로", () => {
  const { catalog } = ProjectCatalog.fromData([
    valid, { title: "<b>굵게</b>", start: "2026-10" }, { title: "세 번째", start: "2026-01", tags: ["X"] }
  ]);
  const box = document.createElement("div");
  new ProjectListView(box).render(catalog.list());
  assert(box.querySelectorAll("article.project").length === 3, "카드 3개");
  assert(box.querySelector("b") === null && box.textContent.includes("<b>굵게</b>"), "HTML로 해석되지 않음");
});

// ───────────────── 결과 출력 ─────────────────
const ul = document.getElementById("results");
let pass = 0, fail = 0;
results.forEach(r => {
  const li = document.createElement("li");
  if (r.group) { li.className = "group"; li.textContent = r.group; li.style.listStyle = "none"; }
  else {
    r.ok ? pass++ : fail++;
    li.className = r.ok ? "pass" : "fail";
    li.textContent = (r.ok ? "✅ " : "❌ ") + r.name + (r.ok ? "" : "  → " + r.msg);
  }
  ul.appendChild(li);
});
document.getElementById("summary").textContent = `통과 ${pass}개 / 실패 ${fail}개 (총 ${pass + fail}개)`;
document.getElementById("summary").className = fail ? "fail" : "pass";
console.log(`TEST RESULT: pass=${pass} fail=${fail}`);
