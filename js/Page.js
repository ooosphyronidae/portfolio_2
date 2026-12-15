// Page: 페이지 하나의 정보(id, 메뉴 이름, 테마)를 담는 값 객체.
// 규칙: id·label은 비어 있을 수 없고, theme은 정해진 값만 허용한다.
// 만든 뒤에는 바뀌지 않는다(freeze).
class Page {
  constructor({ id, label, theme = "navy" }) {
    if (typeof id !== "string" || id.trim() === "") {
      throw new Error("Page: id가 비어 있습니다.");
    }
    if (typeof label !== "string" || label.trim() === "") {
      throw new Error(`Page(${id}): label이 비어 있습니다.`);
    }
    if (!Page.THEMES.includes(theme)) {
      throw new Error(`Page(${id}): 알 수 없는 테마 "${theme}"`);
    }
    this.id = id.trim();
    this.label = label.trim();
    this.theme = theme;
    Object.freeze(this);
  }
}
Page.THEMES = ["navy", "yellow"];
