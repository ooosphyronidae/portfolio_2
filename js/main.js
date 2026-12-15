// main.js: 객체들을 만들고 서로 연결하는 조립 담당.
// 브라우저 입력(주소의 #, 키보드, 시작 버튼)을 PageNavigator에 대한 요청으로 바꾼다.
(function () {
  // 1) 페이지 넘김
  const pageNav = new PageNavigator(PAGE_DATA.map(data => new Page(data)));

  const navView = new NavigationView(pageNav, {
    menu: document.getElementById("menu"),
    dots: document.getElementById("dots"),
    prev: document.getElementById("prev"),
    next: document.getElementById("next"),
    themeRoot: document.body
  });

  // 주소창의 #을 현재 페이지와 맞춤 (예: .../#projects 로 바로 접속 가능)
  function writeHash() {
    const hash = "#" + pageNav.current.id;
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }
  function readHash() {
    const id = location.hash.replace("#", "");
    if (!pageNav.goToId(id)) pageNav.goTo(0); // 모르는 주소면 홈으로
    writeHash();
  }

  pageNav.onChange(() => {
    writeHash();
    window.scrollTo(0, 0);
  });

  document.getElementById("start").addEventListener("click", () => pageNav.goToId("about"));
  window.addEventListener("hashchange", readHash);
  document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") pageNav.prev();
    if (e.key === "ArrowRight") pageNav.next();
  });

  // 2) 프로젝트 목록
  const { catalog, errors } = ProjectCatalog.fromData(PROJECT_DATA);
  errors.forEach(e => console.warn(`[프로젝트 데이터 ${e.index}번 항목 제외] ${e.message}`));
  new ProjectListView(document.getElementById("project-list")).render(catalog.list());

  // 3) 첫 화면
  readHash();
  navView.render();
})();
