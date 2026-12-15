// PageNavigator: "지금 몇 번째 페이지인가"라는 상태와, 그 상태를 바꾸는 규칙을 책임진다.
// 화면(DOM)은 전혀 모른다. 상태가 바뀌면 구독자(onChange)에게 알리기만 한다.
//
// 규칙
//  1. 현재 위치는 항상 0 이상, (페이지 수 - 1) 이하이다.
//  2. 범위 밖이거나 정수가 아닌 요청은 거부(false 반환)하고 기존 위치를 유지한다.
//  3. 페이지가 0개이거나 id가 중복되면 만들 수 없다.
//  4. 실제로 위치가 바뀐 경우에만 구독자에게 알린다.
class PageNavigator {
  #pages;
  #current = 0;      // private: 바깥에서 직접 바꿀 수 없음 → 규칙 우회 불가
  #listeners = [];

  constructor(pages) {
    if (!Array.isArray(pages) || pages.length === 0) {
      throw new Error("PageNavigator: 페이지가 하나 이상 필요합니다.");
    }
    const ids = new Set();
    for (const page of pages) {
      if (!(page instanceof Page)) throw new Error("PageNavigator: Page 객체만 받을 수 있습니다.");
      if (ids.has(page.id)) throw new Error(`PageNavigator: 중복된 페이지 id "${page.id}"`);
      ids.add(page.id);
    }
    this.#pages = [...pages]; // 넘겨받은 배열을 복사해 바깥 변경의 영향을 막음
  }

  // ---- 상태 조회 (복사본 / 읽기 전용) ----
  get pages()   { return [...this.#pages]; }
  get count()   { return this.#pages.length; }
  get index()   { return this.#current; }
  get current() { return this.#pages[this.#current]; }
  hasPrev()     { return this.#current > 0; }
  hasNext()     { return this.#current < this.#pages.length - 1; }
  indexOf(id)   { return this.#pages.findIndex(p => p.id === id); }

  // ---- 상태 변경 (모든 변경은 goTo 한 곳을 거침) ----
  goTo(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.#pages.length) {
      return false;                 // 규칙 2: 거부, 상태 유지
    }
    if (index !== this.#current) {
      this.#current = index;
      this.#notify();               // 규칙 4
    }
    return true;
  }
  goToId(id) {
    const i = this.indexOf(id);
    return i < 0 ? false : this.goTo(i);
  }
  next() { return this.goTo(this.#current + 1); }
  prev() { return this.goTo(this.#current - 1); }

  // ---- 구독 ----
  onChange(listener) {
    if (typeof listener !== "function") throw new Error("onChange: 함수를 넘겨야 합니다.");
    this.#listeners.push(listener);
  }
  #notify() {
    const page = this.current;
    this.#listeners.forEach(fn => fn(page, this.#current));
  }
}
