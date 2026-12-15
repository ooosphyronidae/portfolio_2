// Project: 프로젝트 하나의 정보와, 그 정보가 지켜야 할 규칙을 책임진다.
//
// 규칙
//  1. 제목은 공백만으로 이루어질 수 없다.
//  2. 시작일은 "YYYY-MM" 형식이어야 한다(월은 01~12).
//  3. 종료일은 생략(진행 중)하거나, 같은 형식이면서 시작일보다 빠르지 않아야 한다.
//  4. 태그는 비어 있지 않은 문자열이어야 하고, 중복은 하나로 합친다.
//  5. 규칙을 어기면 객체가 만들어지지 않는다(생성자에서 예외).
//  6. 만든 뒤에는 바꿀 수 없다(freeze) → 검증을 통과한 상태가 계속 유지된다.
class Project {
  static #MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

  constructor({ title, description = "", start, end = null, tags = [] }) {
    if (typeof title !== "string" || title.trim() === "") {
      throw new Error("Project: 제목이 비어 있습니다.");
    }
    const name = title.trim();
    if (typeof start !== "string" || !Project.#MONTH.test(start)) {
      throw new Error(`Project(${name}): 시작일은 YYYY-MM 형식이어야 합니다. (입력: ${start})`);
    }
    if (end !== null) {
      if (typeof end !== "string" || !Project.#MONTH.test(end)) {
        throw new Error(`Project(${name}): 종료일은 YYYY-MM 형식이어야 합니다. (입력: ${end})`);
      }
      if (end < start) { // "YYYY-MM" 문자열은 사전순 비교 = 날짜순 비교
        throw new Error(`Project(${name}): 종료일(${end})이 시작일(${start})보다 빠릅니다.`);
      }
    }
    if (!Array.isArray(tags) || tags.some(t => typeof t !== "string" || t.trim() === "")) {
      throw new Error(`Project(${name}): 태그는 비어 있지 않은 문자열이어야 합니다.`);
    }

    this.title = name;
    this.description = String(description).trim();
    this.start = start;
    this.end = end;
    this.tags = Object.freeze([...new Set(tags.map(t => t.trim()))]);
    Object.freeze(this);
  }

  get isOngoing() { return this.end === null; }

  hasTag(tag) { return this.tags.includes(tag); }

  // 표시용 기간 문자열: "2026.11", "2026.09 ~ 2026.12", "2026.12 ~ 진행 중"
  periodLabel() {
    const fmt = ym => ym.replace("-", ".");
    if (this.isOngoing) return `${fmt(this.start)} ~ 진행 중`;
    if (this.start === this.end) return fmt(this.start);
    return `${fmt(this.start)} ~ ${fmt(this.end)}`;
  }
}
