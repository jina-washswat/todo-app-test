import Icons from '../../icons';
import { CATEGORIES, PRIORITIES } from '../../data';

const I = Icons;

export function CatDot({ cat, size = 8 }) {
  const c = CATEGORIES.find((x) => x.id === cat) || CATEGORIES[0];
  return (
    <span
      title={c.name}
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: 999,
        background: c.color,
        flexShrink: 0,
      }}
    />
  );
}

export function CatPill({ cat }) {
  const c = CATEGORIES.find((x) => x.id === cat) || CATEGORIES[0];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      fontSize: 12, color: "var(--fg-2)",
      padding: "3px 8px 3px 7px",
      borderRadius: 999,
      background: "var(--color-surface-secondary)",
    }}>
      <CatDot cat={cat} />
      {c.name}
    </span>
  );
}

export function PrioChip({ prio, size = "sm" }) {
  const p = PRIORITIES[prio];
  if (!p) return null;
  const h = size === "lg" ? 26 : 22;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      height: h, padding: "0 8px",
      borderRadius: 6,
      fontSize: 12, fontWeight: 500,
      color: p.color, background: p.soft,
    }}>
      <I.Flag size={12} />
      {p.label}
    </span>
  );
}

export function RoundCheck({ checked, onChange, size = 22, accent }) {
  const acc = accent || "var(--color-accent)";
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
      aria-pressed={checked}
      style={{
        width: size, height: size, padding: 0, flexShrink: 0,
        borderRadius: 999, cursor: "pointer",
        border: checked ? `1.5px solid ${acc}` : "1.5px solid var(--color-gray-300)",
        background: checked ? acc : "transparent",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        transition: "background .12s, border-color .12s",
      }}
    >
      {checked && <I.Check size={size * 0.55} color="white" style={{ color: "white" }} />}
    </button>
  );
}

export function SquareCheck({ checked, onChange }) {
  const acc = "var(--color-accent)";
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
      style={{
        width: 16, height: 16, padding: 0, flexShrink: 0,
        borderRadius: 4, cursor: "pointer",
        border: checked ? `1.5px solid ${acc}` : "1.5px solid var(--color-gray-300)",
        background: checked ? acc : "transparent",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
      }}
    >
      {checked && <I.Check size={10} color="white" />}
    </button>
  );
}

export function IconBtn({ icon, label, onClick, active, danger, size = 32 }) {
  const Icon = icon;
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      style={{
        width: size, height: size, padding: 0,
        border: "none", borderRadius: 8, cursor: "pointer",
        background: active ? "var(--color-accent-soft)" : "transparent",
        color: danger ? "var(--color-danger)" : (active ? "var(--color-accent)" : "var(--fg-2)"),
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        transition: "background .12s, color .12s",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = "var(--color-surface-secondary)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
      }}
    >
      <Icon size={16} />
    </button>
  );
}

export function Avatar({ name = "민준", size = 32 }) {
  const initial = name[0] || "?";
  return (
    <span style={{
      width: size, height: size, borderRadius: 999,
      background: "linear-gradient(135deg, var(--color-accent), color-mix(in oklab, var(--color-accent) 60%, #7c3aed))",
      color: "white", fontWeight: 600, fontSize: size * 0.42,
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>
      {initial}
    </span>
  );
}

export function Kbd({ children }) {
  return <span className="kbd">{children}</span>;
}
