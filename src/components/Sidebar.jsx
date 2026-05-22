import Icons from '../icons';
import { CATEGORIES } from '../data';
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

function Item({ id, icon, name, count, accent, danger, kbd, pad, activeView, activeScreen, setActiveView, setScreen }) {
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

function NavBtn({ id, icon, name, kbd, pad, activeScreen, setScreen }) {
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

export default function Sidebar({
  activeView, setActiveView, activeScreen, setScreen, density,
  user, onSignOut, todos = [],
}) {
  // todos가 배열인지 확인
  const safeTodos = Array.isArray(todos) ? todos : [];

  // 오늘 날짜 기준 필터 (due_label 또는 due_date 사용)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayCount = safeTodos.filter((t) => {
    if (t.done) return false;
    if (t.due_label && t.due_label.startsWith('오늘')) return true;
    if (t.due_date) {
      const d = new Date(t.due_date);
      return d >= today && d < tomorrow;
    }
    return false;
  }).length;

  const overdueCount = safeTodos.filter((t) => {
    if (t.done) return false;
    if (t.due_date) {
      return new Date(t.due_date) < today;
    }
    return false;
  }).length;

  const doneCount = safeTodos.filter((t) => t.done).length;
  const inboxCount = safeTodos.filter((t) => !t.done).length;
  const upcomingCount = safeTodos.filter((t) => {
    if (t.done) return false;
    if (t.due_date) {
      const d = new Date(t.due_date);
      return d >= tomorrow;
    }
    return false;
  }).length;

  const COUNTS = {
    today: todayCount, upcoming: upcomingCount, overdue: overdueCount,
    inbox: inboxCount, done: doneCount,
  };

  const pad = density === "spacious" ? 10 : 7;
  const ctx = { pad, activeView, activeScreen, setActiveView, setScreen };

  // 사용자 이름: 이메일 @ 앞부분 or 기본값
  const displayName = user?.email ? user.email.split('@')[0] : '사용자';
  const displayEmail = user?.email || '';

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
      <Item {...ctx} id="today"    icon={I.Today}    name="오늘"       count={COUNTS.today}    accent kbd="1" />
      <Item {...ctx} id="upcoming" icon={I.Upcoming} name="예정"       count={COUNTS.upcoming} kbd="2" />
      <Item {...ctx} id="overdue"  icon={I.Overdue}  name="지연"       count={COUNTS.overdue}  danger kbd="3" />
      <Item {...ctx} id="inbox"    icon={I.Inbox}    name="받은편지함" count={COUNTS.inbox}    kbd="4" />
      <Item {...ctx} id="done"     icon={I.Done}     name="완료"       count={COUNTS.done}     kbd="5" />

      {/* Screens */}
      <SectionLabel style={{ marginTop: 14 }}>둘러보기</SectionLabel>
      <NavBtn {...ctx} id="calendar" icon={I.Calendar} name="캘린더" kbd="C" />
      <NavBtn {...ctx} id="stats"    icon={I.Chart}    name="통계"   kbd="S" />

      {/* Categories */}
      <SectionLabel style={{ marginTop: 14, display: "flex", justifyContent: "space-between" }}>
        <span>카테고리</span>
        <button style={{
          border: "none", background: "transparent", cursor: "pointer",
          color: "var(--fg-3)", padding: 2, borderRadius: 4,
        }}><I.Plus size={12} /></button>
      </SectionLabel>
      {CATEGORIES.map((c) => {
        const count = safeTodos.filter((t) => t.category === c.id && !t.done).length;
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

      {/* footer — user + 로그아웃 */}
      <div style={{
        borderTop: "1px solid var(--color-border)",
        paddingTop: 8,
      }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "10px 10px",
        }}>
          <Avatar name={displayName} size={30} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg-1)", lineHeight: 1.2 }}>
              {displayName}
            </div>
            <div style={{ fontSize: 12, color: "var(--fg-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {displayEmail}
            </div>
          </div>
          <IconBtn icon={I.Gear} label="설정" size={28} />
        </div>

        <button
          type="button"
          onClick={onSignOut}
          style={{
            display: "flex", alignItems: "center", gap: 8, width: "100%",
            padding: "8px 10px",
            border: "none", borderRadius: 8, background: "transparent",
            color: "var(--fg-3)", fontSize: 13, fontFamily: "inherit",
            cursor: "pointer", textAlign: "left",
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-surface-secondary)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
        >
          <I.Gear size={14} />
          <span>로그아웃</span>
        </button>
      </div>
    </aside>
  );
}
