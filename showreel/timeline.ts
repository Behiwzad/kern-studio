export const fps = 24;

export const chapters = [
  { id: "kouman", seconds: 4, color: "#8b72d5" },
  { id: "alidade", seconds: 4.5, color: "#2ccfc8" },
  { id: "nili", seconds: 4.5, color: "#8e76ff" },
  { id: "chat", seconds: 4, color: "#d69d72" },
  { id: "crm", seconds: 4, color: "#43cc99" },
  { id: "brand", seconds: 3.5, color: "#6687ff" },
  { id: "studio", seconds: 3.5, color: "#26bbff" },
] as const;

export const chapterStarts = chapters.map((_, index) =>
  chapters.slice(0, index).reduce((start, chapter) => start + chapter.seconds, 0)
);

export const reelDuration = chapters.reduce((total, chapter) => total + chapter.seconds, 0);
