import { useState } from 'react';
import Icons from '../../icons';
import { CatPill, PrioChip, RoundCheck, SquareCheck, IconBtn, Kbd } from '../shared';

const I = Icons;

const VIEW_META = {
  today:    { name: "오늘",       sub: "2026년 5월 15일 금요일", emptyMsg: "오늘 할 일이 없어요. 멋진 하루 보내세요!" },
  upcoming: { name: "예정",       sub: "앞으로 7일",            emptyMsg: "예정된 일정이 없어요." },
  overdue:  { name: "지연",       sub: "마감일이 지났어요",      emptyMsg: "지연된 항목이 없어요." },
  inbox:    { name: "받은편지함", sub: "모든 할 일",            emptyMsg: "받은편지함이 비어 있어요." },
  done:     { name: "완료",       sub: "최근 30일",             emptyMsg: "완료된 항목이 없어요." },
};

// Supabase 데이터 모델과 기존 목업 모델 모두 지원
// category (신규) | cat (구형), priority | prio, subtasks | subs, due_date | due
function normalizeTodo(t) {
  const now = new Date();
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

  const dueDate = t.due_date ? new Date(t.due_date) : null;
  const isToday = dueDate && dueDate >= today && dueDate < tomorrow;
  const isOverdue = dueDate && dueDate < today && !t.done;

  return {
    ...t,
    cat: t.category || t.cat,
    prio: t.priority || t.prio,
    subs: t.subtasks || t.subs || [],
    due: t.due_label || (isToday ? '오늘' : isOverdue ? '지연' : t.due) || '',
    overdue: isOverdue || t.overdue || false,
    isToday: isToday || (t.due && t.due.startsWith('오늘')) || false,
  };
}

function filterTodos(rawTodos, view) {
  const todos = rawTodos.map(normalizeTodo);
  switch (view) {
    case "today":    return todos.filter((t) => t.isToday && !t.done);
    case "upcoming": return todos.filter((t) => !t.done && !t.overdue && !t.isToday);
    case "overdue":  return todos.filter((t) => t.overdue && !t.done);
    case "done":     return todos.filter((t) => t.done);
    case "inbox":
    default:         return todos.filter((t) => !t.done);
  }
}

function groupBy(todos, view) {
  if (view === "today") return [{ label: "오늘", items: todos }];
  if (view === "overdue") return [{ label: "지연됨", items: todos }];
  if (view === "done") return [{ label: "최근 완료", items: todos }];
  if (view === "upcoming") {
    const tomorrow = todos.filter((t) => t.due && t.due.startsWith("내일"));
    const week = todos.filter((t) => !t.due || !t.due.startsWith("내일"));
    return [
      { label: "내일", items: tomorrow },
      { label: "이번 주", items: week },
    ].filter((g) => g.items.length);
  }
  const overdue = todos.filter((t) => t.overdue);
  const today = todos.filter((t) => t.isToday);
  const rest = todos.filter((t) => !t.overdue && !t.isToday);
  return [
    { label: "지연", items: overdue },
    { label: "오늘", items: today },
    { label: "예정", items: rest },
  ].filter((g) => g.items.length);
}

function ListHeader({ meta, count }) {
  return (
    <header style={{
      padding: "20px 28px 12px",
      borderBottom: "1px solid var(--color-border)",
      display: "flex", alignItems: "flex-end", gap: 16,
      flexShrink: 0,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{
          margin: 0, fontSize: 26, fontWeight: 600,
          letterSpacing: "-0.025em", color: "var(--fg-1)",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>{meta.name}
          <span style={{ fontWeight: 500, color: "var(--fg-3)", marginLeft: 10, fontSize: 18 }}>
            {count}
          </span>
        </h1>
        <div style={{ color: "var(--fg-3)", fontSize: 14, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{meta.sub}</div>
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        <button className="button button--ghost button--sm">
          <I.Filter size={14} /> 필터
        </button>
        <button className="button button--ghost button--sm">
          <I.List size={14} /> 정렬
        </button>
        <button className="button button--primary button--sm">
          <I.Plus size={14} /> 새 할 일
        </button>
      </div>
    </header>
  );
}

function ComposeRow() {
  const [val, setVal] = useState("");
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "12px 14px",
      borderRadius: 12,
      background: "var(--color-surface-secondary)",
      marginTop: 12,
    }}>
      <span style={{
        width: 22, height: 22, borderRadius: 999,
        border: "1.5px dashed var(--color-gray-300)",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        color: "var(--fg-3)",
      }}>
        <I.Plus size={12} />
      </span>
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="할 일 추가 — 예: 내일 14시 디자인 리뷰"
        style={{
          flex: 1, border: "none", background: "transparent", outline: "none",
          fontSize: 15, fontFamily: "inherit", color: "var(--fg-1)",
          padding: "2px 0",
        }}
      />
      <Kbd>N</Kbd>
    </div>
  );
}

function DueChip({ due, overdue, done }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 12, fontWeight: 500,
      color: done ? "var(--fg-3)" : overdue ? "var(--color-danger)" : "var(--fg-2)",
      fontVariantNumeric: "tabular-nums",
    }}>
      <I.Clock size={12} /> {due}
    </span>
  );
}

function TodoRow({ t, selected, onSelect, onToggle, onStar }) {
  const subDone = t.subs.filter((s) => s.done).length;
  const subTotal = t.subs.length;
  const hasMeta = subTotal > 0 || t.notes;

  return (
    <div
      onClick={onSelect}
      style={{
        display: "flex", alignItems: "flex-start", gap: 14,
        padding: "14px 12px",
        borderRadius: 10,
        cursor: "pointer",
        background: selected ? "var(--color-accent-soft)" : "transparent",
        transition: "background .12s",
        marginBottom: 2,
        position: "relative",
      }}
      onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = "var(--color-surface-secondary)"; }}
      onMouseLeave={(e) => { if (!selected) e.currentTarget.style.background = "transparent"; }}
    >
      <div style={{ paddingTop: 1 }}>
        <RoundCheck checked={t.done} onChange={onToggle} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          marginBottom: hasMeta ? 4 : 0,
        }}>
          <span style={{
            fontSize: 15, fontWeight: 500,
            color: t.done ? "var(--fg-3)" : "var(--fg-1)",
            textDecoration: t.done ? "line-through" : "none",
            lineHeight: 1.35,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            flexShrink: 1, minWidth: 0,
          }}>{t.title}</span>
        </div>
        {hasMeta && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <CatPill cat={t.cat} />
            {subTotal > 0 && (
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                fontSize: 12, color: "var(--fg-3)",
              }}>
                <I.Check size={12} /> {subDone}/{subTotal}
              </span>
            )}
            {t.notes && (
              <span style={{
                fontSize: 12, color: "var(--fg-3)",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                maxWidth: 280,
              }}>
                {t.notes}
              </span>
            )}
          </div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        {t.due && <DueChip due={t.due} overdue={t.overdue} done={t.done} />}
        <PrioChip prio={t.prio} />
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onStar(); }}
          style={{
            width: 28, height: 28, padding: 0, border: "none",
            borderRadius: 6, background: "transparent", cursor: "pointer",
            color: t.starred ? "#f59e0b" : "var(--fg-4)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}
        >
          {t.starred ? <I.StarFill size={16} /> : <I.Star size={16} />}
        </button>
      </div>
    </div>
  );
}

function MetaLabel({ icon, children }) {
  const Icon = icon;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--fg-3)" }}>
      <Icon size={13} />{children}
    </div>
  );
}
function MetaVal({ children }) {
  return <div style={{ display: "flex", alignItems: "center", gap: 6 }}>{children}</div>;
}

function DetailPanel({ t, onClose, onToggleSub, onToggle, onStar }) {
  const subDone = t.subs.filter((s) => s.done).length;
  const subTotal = t.subs.length;
  const pct = subTotal ? Math.round((subDone / subTotal) * 100) : 0;

  return (
    <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 18 }}>
      {/* head */}
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <CatPill cat={t.cat} />
        <div style={{ flex: 1 }} />
        <IconBtn icon={t.starred ? I.StarFill : I.Star} label="별표" onClick={onStar} active={t.starred} />
        <IconBtn icon={I.More} label="더보기" />
        <IconBtn icon={I.X} label="닫기" onClick={onClose} />
      </div>

      {/* title + check */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
        <div style={{ paddingTop: 4 }}>
          <RoundCheck checked={t.done} onChange={onToggle} size={26} />
        </div>
        <h2 style={{
          margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em",
          lineHeight: 1.3, flex: 1,
          color: t.done ? "var(--fg-3)" : "var(--fg-1)",
          textDecoration: t.done ? "line-through" : "none",
        }}>{t.title}</h2>
      </div>

      {/* metadata grid */}
      <div style={{
        display: "grid", gridTemplateColumns: "70px 1fr",
        rowGap: 10, columnGap: 12,
        padding: "14px 14px",
        background: "var(--color-surface-secondary)",
        borderRadius: 12,
        fontSize: 13,
      }}>
        <MetaLabel icon={I.Clock}>마감</MetaLabel>
        <MetaVal>
          <span style={{
            fontWeight: 500,
            color: t.overdue ? "var(--color-danger)" : "var(--fg-1)",
          }}>{t.due || "—"}</span>
        </MetaVal>

        <MetaLabel icon={I.Flag}>우선순위</MetaLabel>
        <MetaVal><PrioChip prio={t.prio} /></MetaVal>

        <MetaLabel icon={I.Tag}>카테고리</MetaLabel>
        <MetaVal><CatPill cat={t.cat} /></MetaVal>

        <MetaLabel icon={I.Bell}>알림</MetaLabel>
        <MetaVal>
          <span style={{ color: "var(--fg-2)" }}>30분 전</span>
        </MetaVal>
      </div>

      {/* progress */}
      {subTotal > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--fg-2)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              체크리스트 <span style={{ color: "var(--fg-3)", marginLeft: 4 }}>{subDone}/{subTotal}</span>
            </div>
            <span style={{ fontSize: 12, color: "var(--fg-3)", fontVariantNumeric: "tabular-nums" }}>{pct}%</span>
          </div>
          <div style={{
            height: 4, background: "var(--color-surface-tertiary)",
            borderRadius: 999, overflow: "hidden", marginBottom: 10,
          }}>
            <div style={{
              width: `${pct}%`, height: "100%",
              background: "var(--color-accent)",
              transition: "width .25s ease",
            }} />
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            {t.subs.map((s) => (
              <li key={s.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "8px 8px", borderRadius: 6, cursor: "pointer",
              }}
                onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-surface-secondary)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                onClick={() => onToggleSub(s.id)}
              >
                <SquareCheck checked={s.done} onChange={() => onToggleSub(s.id)} />
                <span style={{
                  flex: 1, fontSize: 14,
                  color: s.done ? "var(--fg-3)" : "var(--fg-1)",
                  textDecoration: s.done ? "line-through" : "none",
                }}>{s.text}</span>
              </li>
            ))}
            <li>
              <button style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%",
                padding: "8px 8px", border: "none", borderRadius: 6,
                background: "transparent", color: "var(--fg-3)", cursor: "pointer",
                fontFamily: "inherit", fontSize: 14,
              }}>
                <I.Plus size={14} /> 항목 추가
              </button>
            </li>
          </ul>
        </div>
      )}

      {/* notes */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--fg-2)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
          메모
        </div>
        <div style={{
          fontSize: 14, lineHeight: 1.55, color: "var(--fg-2)",
          padding: "10px 12px", borderRadius: 8,
          background: "var(--color-surface-secondary)",
          minHeight: 60, whiteSpace: "pre-wrap",
        }}>
          {t.notes || <span style={{ color: "var(--fg-4)" }}>메모를 추가하세요…</span>}
        </div>
      </div>

      {/* actions */}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="button button--tertiary button--sm">
          <I.Paperclip size={14} /> 첨부
        </button>
        <button className="button button--tertiary button--sm">
          <I.User size={14} /> 위임
        </button>
        <div style={{ flex: 1 }} />
        <button className="button button--ghost button--sm" style={{ color: "var(--color-danger)" }}>
          <I.Trash size={14} /> 삭제
        </button>
      </div>
    </div>
  );
}

export default function ScreenMain({
  view, todos, setTodos, selected, setSelected,
  toggleDone, updateTodo,
}) {
  const safeTodos = Array.isArray(todos) ? todos : [];
  const meta = VIEW_META[view] || VIEW_META.inbox;
  const filtered = filterTodos(safeTodos, view);
  const groups = groupBy(filtered, view);

  const toggleTodo = async (id) => {
    const t = safeTodos.find((todo) => todo.id === id);
    if (!t) return;
    const newDone = !t.done;
    // 낙관적 업데이트 (즉각적인 UI 반응)
    setTodos(safeTodos.map((todo) => todo.id === id ? { ...todo, done: newDone } : todo));
    // 서버 동기화
    if (toggleDone) await toggleDone(id, newDone);
  };

  const toggleSub = (todoId, subId) => {
    setTodos(safeTodos.map((t) => t.id !== todoId ? t : {
      ...t,
      subtasks: (t.subtasks || t.subs || []).map((s) =>
        s.id !== subId ? s : { ...s, done: !s.done }
      ),
      subs: (t.subs || t.subtasks || []).map((s) =>
        s.id !== subId ? s : { ...s, done: !s.done }
      ),
    }));
  };

  const toggleStar = async (id) => {
    const t = safeTodos.find((todo) => todo.id === id);
    if (!t) return;
    const newStarred = !t.starred;
    setTodos(safeTodos.map((todo) => todo.id === id ? { ...todo, starred: newStarred } : todo));
    if (updateTodo) await updateTodo(id, { starred: newStarred });
  };

  const sel = safeTodos.find((t) => t.id === selected);
  const normalizedSel = sel ? normalizeTodo(sel) : null;

  return (
    <div style={{
      flex: 1, height: "100%",
      display: "grid",
      gridTemplateColumns: sel ? "1fr 400px" : "1fr",
      transition: "grid-template-columns .2s ease",
      minWidth: 0,
    }}>
      {/* CENTER: list */}
      <section style={{
        display: "flex", flexDirection: "column",
        minWidth: 0, height: "100%", overflow: "hidden",
        background: "var(--color-background)",
      }}>
        <ListHeader meta={meta} count={filtered.length} />
        <div style={{
          flex: 1, overflow: "auto",
          padding: "8px 28px 32px",
        }}>
          <ComposeRow />

          {/* 신규 사용자 빈 상태 — 할 일 0개 */}
          {safeTodos.length === 0 && (
            <div style={{
              padding: "80px 0", textAlign: "center",
              color: "var(--fg-3)", fontSize: 14,
            }}>
              <div style={{
                width: 64, height: 64, borderRadius: 16,
                background: "var(--color-surface-secondary)",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                marginBottom: 16, color: "var(--fg-4)",
              }}>
                <I.Check size={28} />
              </div>
              <div style={{ fontSize: 18, color: "var(--fg-1)", fontWeight: 600, marginBottom: 8 }}>
                아직 할 일이 없어요
              </div>
              <div style={{ fontSize: 14, color: "var(--fg-3)" }}>
                위의 입력창에서 첫 번째 할 일을 추가해 보세요.
              </div>
            </div>
          )}

          {safeTodos.length > 0 && filtered.length === 0 && (
            <div style={{
              padding: "80px 0", textAlign: "center",
              color: "var(--fg-3)", fontSize: 14,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: "var(--color-surface-secondary)",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                marginBottom: 12, color: "var(--fg-4)",
              }}>
                <I.Check size={24} />
              </div>
              <div style={{ fontSize: 16, color: "var(--fg-2)", fontWeight: 500 }}>{meta.emptyMsg}</div>
            </div>
          )}

          {groups.map(({ label, items }) => (
            <div key={label} style={{ marginTop: 18 }}>
              <h3 style={{
                fontSize: 12, fontWeight: 600, color: "var(--fg-3)",
                textTransform: "uppercase", letterSpacing: "0.06em",
                margin: "0 0 6px", padding: "0 8px",
              }}>{label} <span style={{ color: "var(--fg-4)", marginLeft: 6 }}>{items.length}</span></h3>
              <div>
                {items.map((t) => (
                  <TodoRow
                    key={t.id} t={t}
                    selected={selected === t.id}
                    onSelect={() => setSelected(t.id === selected ? null : t.id)}
                    onToggle={() => toggleTodo(t.id)}
                    onStar={() => toggleStar(t.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RIGHT: detail panel */}
      {normalizedSel && (
        <aside style={{
          height: "100%", overflow: "auto",
          borderLeft: "1px solid var(--color-border)",
          background: "var(--color-background)",
        }}>
          <DetailPanel
            t={normalizedSel}
            onClose={() => setSelected(null)}
            onToggleSub={(subId) => toggleSub(normalizedSel.id, subId)}
            onToggle={() => toggleTodo(normalizedSel.id)}
            onStar={() => toggleStar(normalizedSel.id)}
          />
        </aside>
      )}
    </div>
  );
}
