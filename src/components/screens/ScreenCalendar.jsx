import { useState } from 'react';
import Icons from '../../icons';
import { CATEGORIES } from '../../data';

const I = Icons;

const TODAY = { y: 2026, m: 4, d: 15 };

const MONTH_EVENTS = {
  2:  [{ id: 101, cat: "work",     title: "Q2 KPI 정리" }],
  5:  [{ id: 102, cat: "personal", title: "은행 방문" }],
  7:  [{ id: 103, cat: "health",   title: "PT 8시" }, { id: 104, cat: "work", title: "스프린트 리뷰" }],
  10: [{ id: 105, cat: "work",     title: "임원 보고" }, { id: 106, cat: "study", title: "스터디 발표" }],
  13: [{ id: 107, cat: "work",     title: "디자인 시스템 v3.2" }, { id: 108, cat: "health", title: "치과 검진" }],
  14: [{ id: 109, cat: "shop",     title: "마트 장보기" }],
  15: [
    { id: 1, cat: "work",     title: "PR #482 머지" },
    { id: 2, cat: "work",     title: "1:1 미팅 어젠다" },
    { id: 3, cat: "health",   title: "헬스장 — 하체" },
  ],
  16: [{ id: 4, cat: "personal", title: "전세 갱신 서류" }, { id: 110, cat: "study", title: "React 19 정독" }],
  18: [{ id: 5, cat: "study",    title: "React 19 정리" }],
  20: [{ id: 111, cat: "work",   title: "분기 회고 회의" }, { id: 112, cat: "work", title: "스프린트 플래닝" }, { id: 113, cat: "health", title: "PT 8시" }],
  22: [{ id: 6, cat: "shop",     title: "마트 장보기" }],
  23: [{ id: 114, cat: "personal", title: "친구 결혼식" }],
  26: [{ id: 115, cat: "work", title: "디자인 QA 데이" }, { id: 116, cat: "work", title: "팀 회식" }],
  28: [{ id: 117, cat: "study", title: "기술 블로그 발행" }],
  30: [{ id: 118, cat: "personal", title: "월말 정산" }],
};

const WEEK_EVENTS = [
  { day: 0, start: 10, end: 11.5, cat: "work",     title: "주간 스프린트 리뷰" },
  { day: 0, start: 14, end: 15,   cat: "study",    title: "기술 1:1" },
  { day: 0, start: 19, end: 20.5, cat: "health",   title: "PT — 상체" },
  { day: 1, start: 9,  end: 10,   cat: "work",     title: "Standup" },
  { day: 1, start: 13, end: 14.5, cat: "work",     title: "디자인 시스템 리뷰" },
  { day: 2, start: 11, end: 12,   cat: "personal", title: "은행 방문" },
  { day: 2, start: 15, end: 16.5, cat: "work",     title: "임원 보고" },
  { day: 2, start: 19, end: 20.5, cat: "health",   title: "헬스장 — 하체" },
  { day: 3, start: 10, end: 11,   cat: "study",    title: "스터디 발표" },
  { day: 3, start: 16, end: 17,   cat: "work",     title: "1:1" },
  { day: 4, start: 9,  end: 10,   cat: "work",     title: "Standup" },
  { day: 4, start: 14, end: 15,   cat: "work",     title: "PR #482 머지" },
  { day: 4, start: 16.5, end: 17.5, cat: "work",   title: "1:1 미팅 어젠다" },
  { day: 4, start: 19, end: 20.5, cat: "health",   title: "헬스장 — 하체" },
  { day: 5, start: 11, end: 13,   cat: "shop",     title: "마트 장보기" },
  { day: 5, start: 14, end: 16,   cat: "personal", title: "친구 결혼식" },
];

const WEEK_DAY_NAMES = ["월", "화", "수", "목", "금", "토", "일"];

function fmtHour(h) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function MonthEventChip({ ev }) {
  const cat = CATEGORIES.find((c) => c.id === ev.cat) || CATEGORIES[0];
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 4,
      padding: "2px 6px",
      borderRadius: 4,
      background: `color-mix(in oklab, ${cat.color} 14%, transparent)`,
      color: `color-mix(in oklab, ${cat.color} 90%, black 20%)`,
      fontSize: 11.5, fontWeight: 500,
      lineHeight: 1.3,
      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      minWidth: 0,
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: 999,
        background: cat.color, flexShrink: 0,
      }} />
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {ev.title}
      </span>
    </div>
  );
}

function MonthView() {
  const days = [];
  for (let d = 27; d <= 30; d++) days.push({ d, m: 3, dim: true });
  for (let d = 1; d <= 31; d++) days.push({ d, m: 4, dim: false });

  return (
    <div style={{
      marginTop: 8,
      borderRadius: 12,
      overflow: "hidden",
      border: "1px solid var(--color-border)",
    }}>
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(7, 1fr)",
        background: "var(--color-surface-secondary)",
        borderBottom: "1px solid var(--color-border)",
      }}>
        {WEEK_DAY_NAMES.map((d, i) => (
          <div key={d} style={{
            padding: "10px 12px", fontSize: 12,
            fontWeight: 600, letterSpacing: "0.04em",
            color: i === 6 ? "var(--color-danger)" : i === 5 ? "var(--color-accent)" : "var(--fg-2)",
          }}>{d}</div>
        ))}
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        gridAutoRows: "minmax(118px, 1fr)",
      }}>
        {days.map((day, i) => {
          const isToday = day.m === TODAY.m && day.d === TODAY.d;
          const isWeekend = i % 7 >= 5;
          const events = day.m === 4 ? (MONTH_EVENTS[day.d] || []) : [];
          const dayColor = i % 7 === 6 ? "var(--color-danger)" : i % 7 === 5 ? "var(--color-accent)" : "var(--fg-1)";
          return (
            <div key={i} style={{
              padding: 8,
              borderRight: (i % 7 < 6) ? "1px solid var(--color-border)" : "none",
              borderTop: i >= 7 ? "1px solid var(--color-border)" : "none",
              background: isToday ? "color-mix(in oklab, var(--color-accent) 5%, transparent)"
                          : isWeekend ? "color-mix(in oklab, var(--color-gray-100) 50%, transparent)"
                          : "transparent",
              display: "flex", flexDirection: "column", gap: 4,
              minHeight: 0,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                {isToday ? (
                  <span style={{
                    width: 22, height: 22, borderRadius: 999,
                    background: "var(--color-accent)", color: "white",
                    fontSize: 12, fontWeight: 600,
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontVariantNumeric: "tabular-nums",
                  }}>{day.d}</span>
                ) : (
                  <span style={{
                    fontSize: 13, fontWeight: 500,
                    color: day.dim ? "var(--fg-4)" : dayColor,
                    fontVariantNumeric: "tabular-nums",
                    width: 22, textAlign: "center",
                  }}>{day.d}</span>
                )}
                {events.length > 2 && (
                  <span style={{ fontSize: 11, color: "var(--fg-3)", marginLeft: "auto" }}>+{events.length - 2}</span>
                )}
              </div>

              {events.slice(0, 3).map((ev) => (
                <MonthEventChip key={ev.id} ev={ev} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeekEventChip({ ev, hourPx, startHour }) {
  const cat = CATEGORIES.find((c) => c.id === ev.cat) || CATEGORIES[0];
  const top = (ev.start - startHour) * hourPx;
  const height = (ev.end - ev.start) * hourPx - 4;
  return (
    <div style={{
      position: "absolute", left: 4, right: 4,
      top: top + 2,
      height,
      borderRadius: 6,
      background: `color-mix(in oklab, ${cat.color} 16%, transparent)`,
      borderLeft: `3px solid ${cat.color}`,
      padding: "6px 8px",
      overflow: "hidden",
      cursor: "pointer",
    }}>
      <div style={{
        fontSize: 12, fontWeight: 600,
        color: `color-mix(in oklab, ${cat.color} 95%, black 30%)`,
        lineHeight: 1.25,
        overflow: "hidden", textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}>{ev.title}</div>
      <div style={{
        fontSize: 11, color: `color-mix(in oklab, ${cat.color} 75%, black 30%)`,
        fontVariantNumeric: "tabular-nums",
        marginTop: 1,
      }}>
        {fmtHour(ev.start)} – {fmtHour(ev.end)}
      </div>
    </div>
  );
}

function WeekView() {
  const HOUR_PX = 56;
  const HOURS_FULL = Array.from({ length: 15 }, (_, i) => i + 7);
  const NOW_HOUR = 11 + 24 / 60;
  const NOW_TOP = (NOW_HOUR - HOURS_FULL[0]) * HOUR_PX;

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{
        display: "grid", gridTemplateColumns: "56px repeat(7, 1fr)",
        position: "sticky", top: 0, background: "var(--color-background)", zIndex: 2,
        borderBottom: "1px solid var(--color-border)",
      }}>
        <div />
        {[11, 12, 13, 14, 15, 16, 17].map((date, i) => {
          const isToday = date === 15;
          const isWeekend = i >= 5;
          return (
            <div key={i} style={{
              padding: "10px 12px",
              borderLeft: "1px solid var(--color-border)",
              textAlign: "center",
            }}>
              <div style={{
                fontSize: 11, fontWeight: 500,
                color: i === 6 ? "var(--color-danger)" : i === 5 ? "var(--color-accent)" : "var(--fg-3)",
                letterSpacing: "0.04em",
              }}>{WEEK_DAY_NAMES[i]}</div>
              <div style={{
                marginTop: 4,
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                width: 30, height: 30, borderRadius: 999,
                fontSize: 16, fontWeight: 600,
                color: isToday ? "white" : isWeekend ? (i === 6 ? "var(--color-danger)" : "var(--color-accent)") : "var(--fg-1)",
                background: isToday ? "var(--color-accent)" : "transparent",
                fontVariantNumeric: "tabular-nums",
              }}>{date}</div>
            </div>
          );
        })}
      </div>

      <div style={{
        position: "relative",
        display: "grid", gridTemplateColumns: "56px repeat(7, 1fr)",
        border: "1px solid var(--color-border)", borderTop: "none",
        borderRadius: "0 0 12px 12px",
        overflow: "hidden",
      }}>
        <div>
          {HOURS_FULL.map((h) => (
            <div key={h} style={{
              height: HOUR_PX,
              padding: "2px 8px",
              fontSize: 11, color: "var(--fg-3)",
              fontVariantNumeric: "tabular-nums",
              textAlign: "right",
              borderBottom: "1px solid var(--color-border)",
            }}>{String(h).padStart(2, "0")}:00</div>
          ))}
        </div>

        {Array.from({ length: 7 }).map((_, di) => {
          const isToday = di === 4;
          return (
            <div key={di} style={{
              position: "relative",
              borderLeft: "1px solid var(--color-border)",
              background: isToday ? "color-mix(in oklab, var(--color-accent) 4%, transparent)" : "transparent",
            }}>
              {HOURS_FULL.map((h) => (
                <div key={h} style={{ height: HOUR_PX, borderBottom: "1px solid var(--color-border)" }} />
              ))}
              {WEEK_EVENTS.filter((ev) => ev.day === di).map((ev, ei) => (
                <WeekEventChip key={ei} ev={ev} hourPx={HOUR_PX} startHour={HOURS_FULL[0]} />
              ))}
              {isToday && (
                <div style={{
                  position: "absolute", left: 0, right: 0, top: NOW_TOP,
                  height: 0, borderTop: "1.5px solid var(--color-danger)",
                  zIndex: 1,
                }}>
                  <span style={{
                    position: "absolute", left: -5, top: -5,
                    width: 10, height: 10, borderRadius: 999,
                    background: "var(--color-danger)",
                  }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CalendarHeader({ mode, setMode }) {
  return (
    <header style={{
      padding: "20px 28px 16px",
      borderBottom: "1px solid var(--color-border)",
      display: "flex", alignItems: "center", gap: 16,
      flexShrink: 0,
    }}>
      <div style={{ flex: 1 }}>
        <h1 style={{
          margin: 0, fontSize: 26, fontWeight: 600,
          letterSpacing: "-0.025em", color: "var(--fg-1)",
        }}>캘린더</h1>
        <div style={{ color: "var(--fg-3)", fontSize: 14, marginTop: 4 }}>
          {mode === "month" ? "2026년 5월" : "2026년 5월 11일 ~ 17일"}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <button className="button button--ghost button--sm" style={{ padding: "0 8px", width: 32 }}>
          <I.ChevronL size={14} />
        </button>
        <button className="button button--tertiary button--sm">오늘</button>
        <button className="button button--ghost button--sm" style={{ padding: "0 8px", width: 32 }}>
          <I.ChevronR size={14} />
        </button>
      </div>

      <div className="tbg" role="tablist">
        <button className={`tb ${mode === "month" ? "is-active" : ""}`} onClick={() => setMode("month")}>월간</button>
        <button className={`tb ${mode === "week"  ? "is-active" : ""}`} onClick={() => setMode("week")}>주간</button>
      </div>

      <button className="button button--primary button--sm">
        <I.Plus size={14} /> 일정 추가
      </button>
    </header>
  );
}

export default function ScreenCalendar() {
  const [mode, setMode] = useState("month");

  return (
    <div style={{
      flex: 1, height: "100%", display: "flex", flexDirection: "column",
      background: "var(--color-background)", minWidth: 0,
    }}>
      <CalendarHeader mode={mode} setMode={setMode} />
      <div style={{ flex: 1, overflow: "auto", padding: "0 28px 28px" }}>
        {mode === "month" ? <MonthView /> : <WeekView />}
      </div>
    </div>
  );
}
