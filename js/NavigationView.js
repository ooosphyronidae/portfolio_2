// NavigationView: PageNavigator의 상태를 화면에 표시하고, 버튼 클릭을 Navigator에 대한 요청으로 바꾼다.
// 상태를 직접 갖지 않는다. "지금 몇 페이지인가"는 언제나 navigator에게 물어본다.
class NavigationView {
  #nav;
  #els;
  #sections;
  #menuButtons = [];
  #dots = [];

  // els: { menu, dots, prev, next, themeRoot }
  constructor(navigator, els) {
    this.#nav = navigator;
    this.#els = els;

    // 페이지 데이터와 HTML이 맞지 않으면 바로 알려 준다(실수를 조용히 넘기지 않음).
    this.#sections = navigator.pages.map(page => {
      const section = document.getElementById(page.id);
      if (!section) throw new Error(`NavigationView: id="${page.id}"인 섹션이 HTML에 없습니다.`);
      return section;
    });

    // 메뉴 버튼과 점(dot)을 페이지 데이터로부터 생성
    navigator.pages.forEach((page, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = page.label;
      button.addEventListener("click", () => this.#nav.goTo(i));
      els.menu.appendChild(button);
      this.#menuButtons.push(button);

      const dot = document.createElement("span");
      els.dots.appendChild(dot);
      this.#dots.push(dot);
    });

    els.prev.addEventListener("click", () => this.#nav.prev());
    els.next.addEventListener("click", () => this.#nav.next());

    // 상태가 바뀔 때마다 다시 그림
    navigator.onChange(() => this.render());
  }

  render() {
    const now = this.#nav.index;
    this.#sections.forEach((section, k) => {
      section.classList.toggle("active", k === now);
      if (k === now) this.#menuButtons[k].setAttribute("aria-current", "page");
      else this.#menuButtons[k].removeAttribute("aria-current");
      this.#dots[k].classList.toggle("on", k === now);
    });
    this.#els.themeRoot.dataset.theme = this.#nav.current.theme;
    this.#els.prev.disabled = !this.#nav.hasPrev();
    this.#els.next.disabled = !this.#nav.hasNext();
  }
}
