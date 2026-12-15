// ProjectListView: 넘겨받은 Project 목록을 카드로 그리는 책임만 진다.
// 어떤 프로젝트를 어떤 순서로 보여줄지는 ProjectCatalog가 정하고, 이 객체는 받은 그대로 표시한다.
class ProjectListView {
  #container;

  constructor(container) {
    if (!container) throw new Error("ProjectListView: 카드를 넣을 요소가 없습니다.");
    this.#container = container;
  }

  render(projects) {
    this.#container.replaceChildren();

    if (projects.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "아직 등록된 프로젝트가 없어요.";
      this.#container.appendChild(empty);
      return;
    }

    projects.forEach(project => this.#container.appendChild(this.#card(project)));
  }

  // innerHTML 대신 textContent를 사용 → 데이터에 태그 문자가 있어도 글자 그대로 표시됨
  #card(project) {
    const card = document.createElement("article");
    card.className = "project";

    const title = document.createElement("h3");
    title.textContent = project.title;

    const period = document.createElement("p");
    period.className = "period";
    period.textContent = project.periodLabel();

    const desc = document.createElement("p");
    desc.className = "desc";
    desc.textContent = project.description;

    card.append(title, period, desc);

    if (project.tags.length > 0) {
      const tags = document.createElement("ul");
      tags.className = "tags";
      project.tags.forEach(t => {
        const li = document.createElement("li");
        li.textContent = t;
        tags.appendChild(li);
      });
      card.appendChild(tags);
    }
    return card;
  }
}
