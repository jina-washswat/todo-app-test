import { useEffect } from 'react';
import {
  useTweaks, TweaksPanel, TweakSection,
  TweakRadio, TweakColor,
} from './components/TweaksPanel';
import Sidebar from './components/Sidebar';
import ScreenLogin from './components/screens/ScreenLogin';
import ScreenMain from './components/screens/ScreenMain';
import ScreenCalendar from './components/screens/ScreenCalendar';
import ScreenStats from './components/screens/ScreenStats';
import { useAuth } from './hooks/useAuth';
import { useTodos } from './hooks/useTodos';
import { useState } from 'react';

const TWEAK_DEFAULTS = {
  theme: "light",
  accent: "#006fee",
  density: "spacious",
  rounded: "soft",
};

const ACCENT_OPTIONS = [
  { value: "#006fee", soft: "#e6f1ff", softHover: "#cce3ff", softFg: "#004fb3", hover: "#0058c9" },
  { value: "#7c3aed", soft: "#f1ebff", softHover: "#e2d4ff", softFg: "#5b21b6", hover: "#6325d4" },
  { value: "#16a34a", soft: "#e6f5ec", softHover: "#cdebd9", softFg: "#0f6b32", hover: "#128a3e" },
  { value: "#ea580c", soft: "#feece0", softHover: "#fdd9c1", softFg: "#9a3a08", hover: "#c84809" },
];

function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t.theme);
  const a = ACCENT_OPTIONS.find((o) => o.value === t.accent) || ACCENT_OPTIONS[0];
  const r = document.documentElement.style;
  r.setProperty("--color-accent", a.value);
  r.setProperty("--color-accent-hover", a.hover);
  if (t.theme === "dark") {
    r.setProperty("--color-accent-soft",            `color-mix(in oklab, ${a.value} 22%, transparent)`);
    r.setProperty("--color-accent-soft-hover",      `color-mix(in oklab, ${a.value} 32%, transparent)`);
    r.setProperty("--color-accent-soft-foreground", `color-mix(in oklab, ${a.value} 60%, white)`);
  } else {
    r.setProperty("--color-accent-soft",            a.soft);
    r.setProperty("--color-accent-soft-hover",      a.softHover);
    r.setProperty("--color-accent-soft-foreground", a.softFg);
  }
  if (t.rounded === "sharp") {
    r.setProperty("--radius-button-sm", "4px");
    r.setProperty("--radius-button-md", "4px");
    r.setProperty("--radius-button-lg", "6px");
    r.setProperty("--radius-input-lg", "6px");
    r.setProperty("--radius-2xl", "6px");
    r.setProperty("--radius-toast", "6px");
  } else if (t.rounded === "pill") {
    r.setProperty("--radius-button-sm", "999px");
    r.setProperty("--radius-button-md", "999px");
    r.setProperty("--radius-button-lg", "999px");
    r.setProperty("--radius-input-lg", "999px");
  } else {
    r.removeProperty("--radius-button-sm");
    r.removeProperty("--radius-button-md");
    r.removeProperty("--radius-button-lg");
    r.removeProperty("--radius-input-lg");
    r.removeProperty("--radius-2xl");
    r.removeProperty("--radius-toast");
  }
}

export default function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [screen, setScreen] = useState("main");
  const [view, setView] = useState("today");
  const [selected, setSelected] = useState(null);

  // 실제 Supabase 인증
  const { session, loading: authLoading, signOut } = useAuth();
  const { todos, setTodos, createTodo, updateTodo, deleteTodo, toggleDone } = useTodos(session?.user?.id);

  useEffect(() => { applyTheme(tweaks); }, [tweaks.theme, tweaks.accent, tweaks.rounded]);

  useEffect(() => {
    if (!session) return;
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable) return;
      const map = { 1: "today", 2: "upcoming", 3: "overdue", 4: "inbox", 5: "done" };
      if (map[e.key]) { setScreen("main"); setView(map[e.key]); }
      else if (e.key.toLowerCase() === "c") setScreen("calendar");
      else if (e.key.toLowerCase() === "s") setScreen("stats");
      else if (e.key.toLowerCase() === "m") setScreen("main");
      else if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session]);

  const tweaksPanel = (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Appearance" />
      <TweakRadio
        label="Theme"
        value={tweaks.theme}
        options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
        onChange={(v) => setTweak("theme", v)}
      />
      <TweakColor
        label="Accent"
        value={tweaks.accent}
        options={ACCENT_OPTIONS.map((o) => o.value)}
        onChange={(v) => setTweak("accent", v)}
      />
      <TweakRadio
        label="Corners"
        value={tweaks.rounded}
        options={[
          { value: "sharp", label: "Sharp" },
          { value: "soft",  label: "Soft"  },
          { value: "pill",  label: "Pill"  },
        ]}
        onChange={(v) => setTweak("rounded", v)}
      />
      <TweakRadio
        label="Density"
        value={tweaks.density}
        options={[
          { value: "compact",  label: "Compact"  },
          { value: "spacious", label: "Spacious" },
        ]}
        onChange={(v) => setTweak("density", v)}
      />

      <TweakSection label="Navigation" />
      <TweakRadio
        label="Screen"
        value={session ? screen : "login"}
        options={[
          { value: "login",    label: "Login" },
          { value: "main",     label: "Main"  },
          { value: "calendar", label: "월간"  },
          { value: "stats",    label: "통계"  },
        ]}
        onChange={(v) => {
          if (v === "login") { signOut(); }
          else { setScreen(v); }
        }}
      />
    </TweaksPanel>
  );

  // 세션 확인 중 — 빈 화면 flash 방지
  if (authLoading) {
    return null;
  }

  // 비로그인 상태 → 로그인 화면 (인증 게이트)
  if (!session) {
    return (
      <>
        <ScreenLogin onSignIn={() => {}} />
        {tweaksPanel}
      </>
    );
  }

  return (
    <>
      <div style={{ display: "flex", height: "100%", width: "100%", overflow: "hidden" }}>
        <Sidebar
          activeView={view}
          setActiveView={setView}
          activeScreen={screen}
          setScreen={setScreen}
          density={tweaks.density}
          user={session.user}
          onSignOut={signOut}
          todos={todos}
        />
        {screen === "main" && (
          <ScreenMain
            view={view}
            todos={todos}
            setTodos={setTodos}
            selected={selected}
            setSelected={setSelected}
            createTodo={createTodo}
            updateTodo={updateTodo}
            deleteTodo={deleteTodo}
            toggleDone={toggleDone}
          />
        )}
        {screen === "calendar" && <ScreenCalendar />}
        {screen === "stats" && <ScreenStats />}
      </div>
      {tweaksPanel}
    </>
  );
}
