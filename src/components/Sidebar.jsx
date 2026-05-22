import Icons from '../icons';
import { CATEGORIES, TODOS } from '../data';
import { CatDot, IconBtn, Avatar, Kbd } from './shared';

const I = Icons;

function SectionLabel({ children, style }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, color: "var(--fg-3)",
      textTransform: "uppercase", letterSpacing: "0.06em",
      padding: "8px 10px 6px",
      ...style,
    }}>{children}</div>
  );
}

export default function Sidebar({ activeView, setActiveView, activeScreen, setScreen, density }) {
  const todayCount = TODOS.filter((t) => t.due && t.due.startsWith("오늘") && !t.done).length;
  const overdueCount = TODOS.filter((t) => t.overdue).length;
  const inboxCount = TODOS.filter((t) => !t.done).length;
  const doneCount = TODOS.filter((t) => t.done).length;
  const upcomingCount = TODOS.filter((t) => !t.done && !t.overdue && !t.due.startsWith("오늘")).length;

  const COUNTS = {
    today: todayCount, upcoming: upcomingCount, overdue: overdueCount,
    inbox: inboxCount, done: doneCount,
  };

  const pad = density === "spacious" ? 10 : 7;

  function Item({ id, icon, name, count, accent, danger, kbd }) {
    const Icon = icon;
    const isActive = id === activeView && activeScreen === "main";
    return (
      <button
        type="button"
        onClick={() => { setActiveView(id); setScreen("main"); }}
        style={{
          display: "flex", alignItems: "center", gap: 10, width: "100%",
          padding: `${pad}px 10px`,
          border: "none", borderRadius: 8,
          background: isActive ? "var(--color-surface-secondary)" : "transparent",
          color: isActive ? "var(--fg-1)" : "var(--fg-2)",
          fontSize: 14, fontWeight: isActive ? 600 : 500, fontFamily: "inherit",
          cursor: "pointer", textAlign: "left",
          transition: "background .12s",
        }}
        onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "var(--color-surface-secondary)"; }}
        onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
      >
        <Icon size={16} style={{ color: danger ? "var(--color-danger)" : (accent ? "var(--color-accent)" : "currentColor") }} />
        <span style={{ flex: 1 }}>{name}</span>
        {kbd && <Kbd>{kbd}</Kbd>}
        {count != null && (
          <span style={{
            fontSize: 12, fontVariantNumeric: "tabular-nums",
            color: danger ? "var(--color-danger)" : "var(--fg-3)",
            fontWeight: 500, minWidth: 16, textAlign: "right",
          }}>{count}</span>
        )}
      </button>
    );
  }

  function NavBtn({ id, icon, name, kbd }) {
    const Icon = icon;
    const isActive = activeScreen === id;
    return (
      <button
        type="button"
        onClick={() => setScreen(id)}
        style={{
          display: "flex", alignItems: "center", gap: 10, width: "100%",
          padding: `${pad}px 10px`,
          border: "none", borderRadius: 8,
          background: isActive ? "var(--color-surface-secondary)" : "transparent",
          color: isActive ? "var(--fg-1)" : "var(--fg-2)",
          fontSize: 14, fontWeight: isActive ? 600 : 500, fontFamily: "inherit",
          cursor: "pointer", textAlign: "left",
        }}
        onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "var(--color-surface-secondary)"; }}
        onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
      >
        <Icon size={16} />
        <span style={{ flex: 1 }}>{name}</span>
        {kbd && <Kbd>{kbd}</Kbd>}
      </button>
    );
  }

  return (
    <aside style={{
      width: 248, height: "100%", flexShrink: 0,
      display: "flex", flexDirection: "column",
      background: "var(--color-background)",
      borderRight: "1px solid var(--color-border)",
      padding: "16px 12px 12px",
    }}>
      {/* brand + user */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "6px 8px 14px",
      }}>
        <span style={{
          width: 26, height: 26, borderRadius: 7,
          background: "var(--color-accent)", color: "white",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}>
          <I.Check size={14} />
        </span>
        <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em" }}>도담</span>
        <div style={{ flex: 1 }} />
        <IconBtn icon={I.Search} label="검색" size={28} />
        <IconBtn icon={I.Bell} label="알림" size={28} />
      </div>

      {/* search bar */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 10px",
        background: "var(--color-surface-secondary)",
        borderRadius: 10,
        color: "var(--fg-3)", fontSize: 13,
        marginBottom: 14, cursor: "text",
      }}>
        <I.Search size={14} />
        <span style={{ flex: 1 }}>검색</span>
        <Kbd>⌘</Kbd><Kbd>K</Kbd>
      </div>

      {/* Views */}
      <SectionLabel>뷰</SectionLabel>
      <Item id="today"    icon={I.Today}    name="오늘"       count={COUNTS.today}    accent kbd="1" />
      <Item id="upcoming" icon={I.Upcoming} name="예정"       count={COUNTS.upcoming} kbd="2" />
      <Item id="overdue"  icon={I.Overdue}  name="지연"       count={COUNTS.overdue}  danger kbd="3" />
      <Item id="inbox"    icon={I.Inbox}    name="받은편지함" count={COUNTS.inbox}    kbd="4" />
      <Item id="done"     icon={I.Done}     name="완료"       count={COUNTS.done}     kbd="5" />

      {/* Screens */}
      <SectionLabel style={{ marginTop: 14 }}>둘러보기</SectionLabel>
      <NavBtn id="calendar" icon={I.Calendar} name="캘린더" kbd="C" />
      <NavBtn id="stats"    icon={I.Chart}    name="통계"   kbd="S" />

      {/* Categories */}
      <SectionLabel style={{ marginTop: 14, display: "flex", justifyContent: "space-between" }}>
        <span>카테고리</span>
        <button style={{
          border: "none", background: "transparent", cursor: "pointer",
          color: "var(--fg-3)", padding: 2, borderRadius: 4,
        }}><I.Plus size={12} /></button>
      </SectionLabel>
      {CATEGORIES.map((c) => {
        const count = TODOS.filter((t) => t.cat === c.id && !t.done).length;
        return (
          <button key={c.id} type="button"
            style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: `${pad}px 10px`,
              border: "none", borderRadius: 8, background: "transparent",
              color: "var(--fg-2)", fontSize: 14, fontWeight: 500, fontFamily: "inherit",
              cursor: "pointer", textAlign: "left",
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-surface-secondary)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
          >
            <CatDot cat={c.id} size={10} />
            <span style={{ flex: 1 }}>{c.name}</span>
            <span style={{ fontSize: 12, color: "var(--fg-3)", fontVariantNumeric: "tabular-nums" }}>{count}</span>
          </button>
        );
      })}

      <div style={{ flex: 1 }} />

      {/* footer — user */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 10px",
        borderTop: "1px solid var(--color-border)",
      }}>
        <Avatar name="민준" size={30} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg-1)", lineHeight: 1.2 }}>김민준</div>
          <div style={{ fontSize: 12, color: "var(--fg-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            minjun@company.co.kr
          </div>
        </div>
        <IconBtn icon={I.Gear} label="설정" size={28} />
      </div>
    </aside>
  );
}
