import Icons from '../../icons';
import { CATEGORIES } from '../../data';
import { CatDot } from '../shared';

const I = Icons;

const STREAK_CURRENT = 28;
const STREAK_BEST    = 47;

const WEEK_BARS = [
  { d: "월", count: 6, done: 6 },
  { d: "화", count: 8, done: 7 },
  { d: "수", count: 5, done: 5 },
  { d: "목", count: 9, done: 8 },
  { d: "금", count: 7, done: 3, today: true },
  { d: "토", count: 4, done: 0, future: true },
  { d: "일", count: 3, done: 0, future: true },
];

const HEATMAP = (() => {
  const rng = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const cells = [];
  for (let c = 0; c < 16; c++) {
    const col = [];
    for (let r = 0; r < 7; r++) {
      const v = Math.max(0, Math.min(4, Math.floor(Math.abs(rng(c * 7 + r)) * 5)));
      const future = (c === 15 && r >= 5);
      col.push({ v, future });
    }
    cells.push(col);
  }
  return cells;
})();

const CATEGORY_BREAKDOWN = [
  { cat: "work",     count: 38, hours: 24 },
  { cat: "health",   count: 14, hours: 8 },
  { cat: "study",    count: 12, hours: 11 },
  { cat: "personal", count: 9,  hours: 4 },
  { cat: "shop",     count: 4,  hours: 2 },
];
const CAT_TOTAL = CATEGORY_BREAKDOWN.reduce((s, c) => s + c.count, 0);

const BADGES = [
  { id: "b1", name: "한 주 풀 마감",  desc: "월~금 매일 완료",  icon: "🔥", earned: true,  date: "2026.05.09" },
  { id: "b2", name: "조기 출발",     desc: "오전 9시 전 첫 완료",  icon: "🌅", earned: true,  date: "2026.05.10" },
  { id: "b3", name: "100개 클럽",   desc: "한 달 100개 완료",   icon: "💯", earned: true,  date: "2026.04.30" },
  { id: "b4", name: "꾸준함",        desc: "30일 연속 스트릭",   icon: "📅", earned: false, progress: 28, target: 30 },
  { id: "b5", name: "운동 루틴",     desc: "건강 카테고리 20개",  icon: "💪", earned: false, progress: 14, target: 20 },
  { id: "b6", name: "지연 제로",     desc: "한 주 지연 없음",     icon: "✨", earned: false, progress: 4,  target: 7 },
];

const RECENT_DONE = [
  { title: "월간 회고 작성",       cat: "personal", time: "오늘 10:12" },
  { title: "토스 송금 — 회비",     cat: "personal", time: "오늘 09:24" },
  { title: "PR #482 코드 리뷰",    cat: "work",     time: "어제 17:48" },
  { title: "Storybook 스크린샷",   cat: "work",     time: "어제 16:02" },
  { title: "PT — 상체 루틴",       cat: "health",   time: "어제 19:30" },
  { title: "React 19 블로그 정독", cat: "study",    time: "수요일" },
];

function CardHead({ title, sub, right }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "var(--fg-1)" }}>{title}</h3>
      {sub && <span style={{ fontSize: 12, color: "var(--fg-3)" }}>{sub}</span>}
      <div style={{ flex: 1 }} />
      {right}
    </div>
  );
}

function Mini({ label, value, unit }) {
  return (
    <div style={{ fontVariantNumeric: "tabular-nums" }}>
      <div style={{ fontSize: 11, opacity: 0.75, letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 600 }}>
        {value}<span style={{ fontSize: 13, opacity: 0.7, marginLeft: 3 }}>{unit}</span>
      </div>
    </div>
  );
}

function StreakBanner() {
  return (
    <div style={{
      borderRadius: 20,
      padding: "28px 28px",
      background: "linear-gradient(135deg, var(--color-accent), color-mix(in oklab, var(--color-accent) 60%, #7c3aed))",
      color: "white",
      display: "grid",
      gridTemplateColumns: "1fr auto",
      gap: 24,
      alignItems: "center",
      overflow: "hidden",
      position: "relative",
    }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.78 }}>
          현재 스트릭
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 6 }}>
          <span style={{ fontSize: 64, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}>
            {STREAK_CURRENT}
          </span>
          <span style={{ fontSize: 18, opacity: 0.85 }}>일째 연속</span>
        </div>
        <div style={{ fontSize: 14, opacity: 0.85, marginTop: 10, maxWidth: 380 }}>
          이번 달도 거의 다 채웠어요. 최고 기록까지 <b style={{ fontWeight: 600 }}>19일</b> 남았어요.
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: "right" }}>
        <Mini label="최고 기록" value={STREAK_BEST} unit="일" />
        <Mini label="이번 달 완료" value="84" unit="개" />
        <Mini label="평균 완료율" value="92" unit="%" />
      </div>
      <div aria-hidden style={{
        position: "absolute", right: -40, bottom: -60,
        fontSize: 220, opacity: 0.12, lineHeight: 1,
        transform: "rotate(-12deg)",
      }}>🔥</div>
    </div>
  );
}

function KeyDot({ color, label, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12, color: "var(--fg-3)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <span style={{ width: 8, height: 8, borderRadius: 2, background: color }} />{label}
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--color-accent-soft)" }} />{sub}
      </span>
    </div>
  );
}

function WeekChart() {
  const max = Math.max(...WEEK_BARS.map((b) => b.count));
  return (
    <div style={{
      borderRadius: 16, padding: 20,
      background: "var(--color-surface)",
      border: "1px solid var(--color-border)",
    }}>
      <CardHead title="이번 주" sub="요일별 완료 추이" right={<KeyDot color="var(--color-accent)" label="완료" sub="예정" />} />
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8,
        marginTop: 12, alignItems: "end",
        height: 140,
      }}>
        {WEEK_BARS.map((b, i) => {
          const completedH = (b.done / max) * 100;
          const plannedH = (b.count / max) * 100;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%" }}>
              <div style={{
                position: "relative", width: "100%", maxWidth: 36,
                flex: 1, display: "flex", alignItems: "end",
              }}>
                <div style={{
                  position: "absolute", inset: 0,
                  borderRadius: 6,
                  background: b.future ? "var(--color-surface-secondary)" : "var(--color-accent-soft)",
                  top: `${100 - plannedH}%`,
                }} />
                <div style={{
                  position: "absolute", left: 0, right: 0,
                  bottom: 0,
                  height: `${completedH}%`,
                  borderRadius: 6,
                  background: b.future ? "transparent" : "var(--color-accent)",
                }} />
              </div>
              <div style={{
                fontSize: 12, fontWeight: 500,
                color: b.today ? "var(--color-accent)" : "var(--fg-3)",
                fontVariantNumeric: "tabular-nums",
              }}>{b.d}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Heatmap() {
  const scale = [
    "var(--color-surface-secondary)",
    "color-mix(in oklab, var(--color-accent) 18%, transparent)",
    "color-mix(in oklab, var(--color-accent) 38%, transparent)",
    "color-mix(in oklab, var(--color-accent) 60%, transparent)",
    "var(--color-accent)",
  ];
  return (
    <div style={{
      borderRadius: 16, padding: 20,
      background: "var(--color-surface)",
      border: "1px solid var(--color-border)",
    }}>
      <CardHead title="활동 기록" sub="최근 16주" right={
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--fg-3)" }}>
          적음
          {scale.map((c, i) => (
            <span key={i} style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />
          ))}
          많음
        </div>
      } />
      <div style={{ marginTop: 12, display: "flex", gap: 3 }}>
        {HEATMAP.map((col, ci) => (
          <div key={ci} style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
            {col.map((cell, ri) => (
              <div key={ri} style={{
                aspectRatio: "1 / 1",
                borderRadius: 2,
                background: cell.future ? "transparent" : scale[cell.v],
                border: cell.future ? "1px dashed var(--color-border)" : "none",
              }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function BadgeCard({ b }) {
  return (
    <div style={{
      position: "relative",
      padding: "16px 14px",
      borderRadius: 12,
      background: b.earned
        ? "color-mix(in oklab, var(--color-accent-soft) 100%, transparent)"
        : "var(--color-surface-secondary)",
      border: b.earned ? "1px solid color-mix(in oklab, var(--color-accent) 25%, transparent)" : "1px solid transparent",
      display: "flex", flexDirection: "column", gap: 8,
      opacity: b.earned ? 1 : 0.85,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: b.earned ? "var(--color-accent)" : "var(--color-surface-tertiary)",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontSize: 22, filter: b.earned ? "none" : "grayscale(0.7)",
      }}>{b.icon}</div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--fg-1)", letterSpacing: "-0.01em" }}>{b.name}</div>
        <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 2 }}>{b.desc}</div>
      </div>
      {b.earned ? (
        <div style={{ fontSize: 11, color: "var(--color-accent)", fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
          획득 · {b.date}
        </div>
      ) : (
        <div>
          <div style={{
            height: 4, background: "var(--color-surface-tertiary)",
            borderRadius: 999, overflow: "hidden", marginBottom: 4,
          }}>
            <div style={{
              width: `${(b.progress / b.target) * 100}%`,
              height: "100%", background: "var(--color-gray-500)",
            }} />
          </div>
          <div style={{ fontSize: 11, color: "var(--fg-3)", fontVariantNumeric: "tabular-nums" }}>
            {b.progress} / {b.target}
          </div>
        </div>
      )}
    </div>
  );
}

function BadgeGrid() {
  return (
    <div style={{
      borderRadius: 16, padding: 20,
      background: "var(--color-surface)",
      border: "1px solid var(--color-border)",
    }}>
      <CardHead
        title="성취 배지"
        sub={`${BADGES.filter((b) => b.earned).length} / ${BADGES.length} 획득`}
        right={<a className="link" href="#" style={{ fontSize: 13 }}>전체 보기 <I.ChevronR size={12} /></a>}
      />
      <div style={{
        marginTop: 14,
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 12,
      }}>
        {BADGES.map((b) => (
          <BadgeCard key={b.id} b={b} />
        ))}
      </div>
    </div>
  );
}

function Tile({ label, value, delta, up, icon }) {
  const Icon = icon;
  return (
    <div style={{
      padding: "14px 14px",
      borderRadius: 12,
      background: "var(--color-surface)",
      border: "1px solid var(--color-border)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--fg-3)", fontSize: 12 }}>
        <span>{label}</span>
        <Icon size={14} />
      </div>
      <div style={{
        fontSize: 26, fontWeight: 600, color: "var(--fg-1)",
        letterSpacing: "-0.02em", marginTop: 6,
        fontVariantNumeric: "tabular-nums",
      }}>{value}</div>
      <div style={{
        fontSize: 12, marginTop: 2, fontWeight: 500,
        color: up ? "var(--color-success-soft-foreground)" : "var(--color-danger)",
      }}>{up ? "▲" : "▼"} {delta} <span style={{ color: "var(--fg-3)", fontWeight: 400 }}>지난주 대비</span></div>
    </div>
  );
}

function StatTiles() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      <Tile label="이번 주 완료" value="29" delta="+12%" up icon={I.Check} />
      <Tile label="평균 완료 시간" value="3.2h" delta="-0.4h" up icon={I.Clock} />
      <Tile label="지연 항목"     value="2"  delta="-3"   up icon={I.Overdue} />
      <Tile label="이번 달 만든 일" value="91" delta="+8"  up icon={I.Plus} />
    </div>
  );
}

function CategoryBreakdown() {
  return (
    <div style={{
      borderRadius: 16, padding: 20,
      background: "var(--color-surface)",
      border: "1px solid var(--color-border)",
    }}>
      <CardHead title="카테고리 분포" sub={`총 ${CAT_TOTAL}개 완료`} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
        {CATEGORY_BREAKDOWN.map((row) => {
          const cat = CATEGORIES.find((c) => c.id === row.cat);
          const pct = Math.round((row.count / CAT_TOTAL) * 100);
          return (
            <div key={row.cat}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <CatDot cat={row.cat} />
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--fg-1)", flex: 1 }}>{cat.name}</span>
                <span style={{ fontSize: 12, color: "var(--fg-3)", fontVariantNumeric: "tabular-nums" }}>
                  {row.count}개 · {pct}%
                </span>
              </div>
              <div style={{
                height: 6, borderRadius: 999, background: "var(--color-surface-secondary)",
              }}>
                <div style={{
                  width: `${pct}%`, height: "100%", borderRadius: 999,
                  background: cat.color,
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RecentDoneList() {
  return (
    <div style={{
      borderRadius: 16, padding: 20,
      background: "var(--color-surface)",
      border: "1px solid var(--color-border)",
    }}>
      <CardHead title="최근 완료" sub="지난 며칠" />
      <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "flex", flexDirection: "column" }}>
        {RECENT_DONE.map((t, i) => (
          <li key={i} style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "8px 0",
            borderBottom: i < RECENT_DONE.length - 1 ? "1px solid var(--color-border)" : "none",
          }}>
            <span style={{
              width: 18, height: 18, borderRadius: 999,
              background: "var(--color-accent)",
              display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <I.Check size={10} color="white" />
            </span>
            <span style={{ flex: 1, fontSize: 13.5, color: "var(--fg-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
            <CatDot cat={t.cat} />
            <span style={{ fontSize: 12, color: "var(--fg-3)", fontVariantNumeric: "tabular-nums", marginLeft: 4 }}>{t.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ScreenStats() {
  return (
    <div style={{
      flex: 1, height: "100%", overflow: "auto",
      background: "var(--color-background)",
    }}>
      <header style={{
        padding: "20px 28px 16px",
        borderBottom: "1px solid var(--color-border)",
        display: "flex", alignItems: "flex-end", gap: 16,
      }}>
        <div style={{ flex: 1 }}>
          <h1 style={{
            margin: 0, fontSize: 26, fontWeight: 600,
            letterSpacing: "-0.025em", color: "var(--fg-1)",
          }}>통계</h1>
          <div style={{ color: "var(--fg-3)", fontSize: 14, marginTop: 4 }}>
            나의 일 습관 · 최근 30일
          </div>
        </div>
        <div className="tbg">
          <button className="tb">7일</button>
          <button className="tb is-active">30일</button>
          <button className="tb">올해</button>
        </div>
      </header>

      <div style={{
        padding: "24px 28px 40px",
        display: "grid",
        gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)",
        gap: 20,
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
          <StreakBanner />
          <WeekChart />
          <Heatmap />
          <BadgeGrid />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
          <StatTiles />
          <CategoryBreakdown />
          <RecentDoneList />
        </div>
      </div>
    </div>
  );
}
