// 포트폴리오 콘텐츠 데이터.
// 새 페이지나 프로젝트를 추가할 때는 대부분 이 파일만 수정하면 된다.

// 페이지 순서 = 메뉴 순서 = 이전/다음 순서
// theme: "navy"(기본) 또는 "yellow"
const PAGE_DATA = [
  { id: "home",     label: "홈" },
  { id: "about",    label: "소개" },
  { id: "learning", label: "공부 중" },
  { id: "projects", label: "프로젝트" },
  { id: "contact",  label: "연락", theme: "yellow" }
];

// start / end: "YYYY-MM" 형식, 진행 중이면 end를 생략(null)
const PROJECT_DATA = [
  {
    title: "GitHub Pages 포트폴리오",
    description: "지금 보고 있는 이 페이지예요. 앞으로 만드는 프로젝트를 여기에 차곡차곡 추가할 예정입니다.",
    start: "2026-11",
    end: "2026-11",
    tags: ["HTML/CSS", "JavaScript", "GitHub Pages"]
  },
  {
    title: "포트폴리오 객체지향 개선",
    description: "페이지 넘김과 프로젝트 목록을 객체로 나누어, 규칙을 지키면서 콘텐츠를 쉽게 추가할 수 있도록 구조를 바꾸었어요.",
    start: "2026-12",
    end: "2026-12",
    tags: ["JavaScript", "객체지향"]
  }
];
