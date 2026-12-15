// ProjectCatalog: 여러 Project를 모아 관리하는 책임(원본 목록 보관, 중복 방지, 정렬된 목록 제공).
//
// 규칙
//  1. Project 객체만 등록할 수 있다.
//  2. 같은 제목(앞뒤 공백·대소문자 무시)은 두 번 등록할 수 없다. 거부되면 기존 목록은 그대로다.
//  3. list()는 복사본을 돌려준다 → 받은 쪽이 배열을 바꿔도 원본 목록은 변하지 않는다.
class ProjectCatalog {
  #projects = [];

  add(project) {
    if (!(project instanceof Project)) {
      throw new Error("ProjectCatalog: Project 객체만 등록할 수 있습니다.");
    }
    const key = project.title.toLowerCase();
    if (this.#projects.some(p => p.title.toLowerCase() === key)) {
      throw new Error(`ProjectCatalog: "${project.title}"은(는) 이미 등록된 제목입니다.`);
    }
    this.#projects.push(project);
  }

  get size() { return this.#projects.length; }

  // 최신 시작일 순(같으면 제목순)으로 정렬된 복사본
  list() {
    return [...this.#projects].sort((a, b) =>
      b.start.localeCompare(a.start) || a.title.localeCompare(b.title, "ko"));
  }

  byTag(tag) {
    return this.list().filter(p => p.hasTag(tag));
  }

  // 원시 데이터 배열로부터 카탈로그를 만든다.
  // 잘못된 항목 하나 때문에 페이지 전체가 깨지지 않도록, 그 항목만 제외하고 이유를 errors에 모은다.
  static fromData(rawList) {
    const catalog = new ProjectCatalog();
    const errors = [];
    rawList.forEach((raw, index) => {
      try {
        catalog.add(new Project(raw));
      } catch (e) {
        errors.push({ index, message: e.message });
      }
    });
    return { catalog, errors };
  }
}
