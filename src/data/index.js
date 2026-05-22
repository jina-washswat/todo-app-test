export const CATEGORIES = [
  { id: "work",     name: "업무",   color: "var(--cat-work)"     },
  { id: "personal", name: "개인",   color: "var(--cat-personal)" },
  { id: "study",    name: "학습",   color: "var(--cat-study)"    },
  { id: "health",   name: "건강",   color: "var(--cat-health)"   },
  { id: "shop",     name: "쇼핑",   color: "var(--cat-shop)"     },
];

export const PRIORITIES = {
  P1: { label: "긴급",  color: "var(--color-danger)",   soft: "var(--color-danger-soft)"  },
  P2: { label: "높음",  color: "#f59e0b",               soft: "color-mix(in oklab, #f59e0b 18%, white)" },
  P3: { label: "보통",  color: "var(--color-accent)",   soft: "var(--color-accent-soft)"  },
  P4: { label: "낮음",  color: "var(--color-gray-500)", soft: "var(--color-surface-secondary)" },
};

export const VIEWS = [
  { id: "today",    name: "오늘",       icon: "Today",    count: 3, accent: true },
  { id: "upcoming", name: "예정",       icon: "Upcoming", count: 8 },
  { id: "overdue",  name: "지연",       icon: "Overdue",  count: 2, danger: true },
  { id: "inbox",    name: "받은편지함", icon: "Inbox",    count: 12 },
  { id: "done",     name: "완료",       icon: "Done",     count: 47 },
];
