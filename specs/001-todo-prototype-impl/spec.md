# Feature Specification: 도담 Todo App — Pixel-Perfect Prototype Implementation

**Feature Branch**: `001-todo-prototype-impl`

**Created**: 2026-05-22

**Status**: Draft

**Source**: Claude Design prototype — `claude.ai/design/p/019e2a85-8aa2-7673-b386-1925e4620b73`

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Login & Onboarding (Priority: P1)

A first-time or signed-out user lands on the app and authenticates to access their tasks.

**Why this priority**: Entry gate — without it no other screen is reachable.

**Independent Test**: Navigate to the app → see Login screen → complete sign-in → land on Main screen.

**Acceptance Scenarios**:

1. **Given** the user opens the app unauthenticated, **When** the Login screen renders, **Then** the screen shows the 도담 wordmark, a headline, Google & Apple social login buttons, and a rotated stack of three preview task cards on the right half.
2. **Given** the Login screen is visible, **When** the user clicks "Google로 계속하기", **Then** the Google OAuth flow launches and on success the user lands on the Main screen (오늘 view).
3. **Given** the Login screen is visible, **When** the Tweaks panel Screen dropdown is changed to "Login", **Then** the Login screen appears regardless of authentication state.
4. **Given** the user is authenticated, **When** they press the Tweaks panel Screen → "Login", **Then** a signed-out state is simulated and the Login screen is shown.

---

### User Story 2 — Main Screen: Sidebar Navigation (Priority: P1)

A signed-in user navigates between views and screens using the sidebar.

**Why this priority**: Core navigation — determines which tasks are visible.

**Independent Test**: Load Main → click each sidebar item → verify correct task list is shown.

**Acceptance Scenarios**:

1. **Given** the Main screen is open, **When** the user clicks "오늘" (keyboard: `1`), **Then** only tasks due today that are not completed are shown in the center panel, and the row is highlighted with the accent color.
2. **Given** the Main screen is open, **When** the user clicks "예정" (keyboard: `2`), **Then** tasks due in the future are grouped by "내일" and "이번 주".
3. **Given** the Main screen is open, **When** the user clicks "지연" (keyboard: `3`), **Then** overdue tasks are shown; the count badge and the overdue icon are displayed in the danger color (red).
4. **Given** the Main screen is open, **When** the user clicks "받은편지함" (keyboard: `4`), **Then** all incomplete tasks are shown ungrouped.
5. **Given** the Main screen is open, **When** the user clicks "완료" (keyboard: `5`), **Then** only done tasks are shown with strikethrough titles.
6. **Given** the sidebar is visible, **When** the user clicks "캘린더" (keyboard: `C`), **Then** the Calendar screen replaces the task list area.
7. **Given** the sidebar is visible, **When** the user clicks "통계" (keyboard: `S`), **Then** the Stats screen is shown.
8. **Given** a category row (e.g. "업무") is clicked, **Then** the center panel filters tasks to that category only.
9. **Given** the Density tweak is set to "Compact", **When** the sidebar renders, **Then** all nav item vertical padding is visibly smaller than in "Spacious" mode.

---

### User Story 3 — Main Screen: Task List & Quick-Add (Priority: P1)

A user views, creates, and interacts with tasks in the center panel.

**Why this priority**: Core CRUD — the primary user job.

**Independent Test**: Load 오늘 view → see task rows → toggle completion → add a task via quick-add row.

**Acceptance Scenarios**:

1. **Given** the 오늘 view is active, **When** the list renders, **Then** the header shows "오늘 N" (where N = count), today's full date in Korean (e.g. "2026년 5월 15일 금요일"), plus "필터", "정렬", and "+ 새 할 일" buttons.
2. **Given** the list is shown, **When** it renders, **Then** the quick-add row appears first: a dashed-border circle icon on the left, placeholder text "할 일 추가 — 예: 내일 14시 디자인 리뷰", and a `[N]` kbd badge on the right.
3. **Given** tasks are grouped (오늘 view), **When** the list renders, **Then** group headers are uppercase eyebrow labels (12 px, 0.06em letter-spacing) with a muted count.
4. **Given** a task row renders, **When** inspected, **Then** it shows from left to right: circular checkbox (22 px), title (15 px/500), a second row with CatPill + checklist fraction + truncated notes, then on the right: time badge with clock icon, priority chip, and star button.
5. **Given** the user clicks a task row, **When** it is selected, **Then** its background changes to `--color-accent-soft` and the detail panel slides in on the right (grid becomes 1fr 400px).
6. **Given** a task is selected, **When** the user clicks the same row again, **Then** the selection is cleared and the detail panel closes.
7. **Given** a task has `done: true`, **When** it renders, **Then** the title has `text-decoration: line-through` and uses `--fg-3` (muted) color.
8. **Given** the user clicks the circular checkbox, **When** it toggles, **Then** the task is immediately marked done/undone with the accent fill animation, and the task count in the header and sidebar updates.
9. **Given** the user clicks the star button, **When** it toggles, **Then** the icon fills amber (#f59e0b) when starred and reverts to muted gray when unstarred.
10. **Given** the user types in the quick-add input, **When** they press Enter, **Then** a new task is created with today's date and appears at the top of the current view's list.

---

### User Story 4 — Main Screen: Detail Panel (Priority: P1)

A user views and edits the full details of a selected task in the right panel.

**Why this priority**: Without it users cannot see checklists, notes, or full metadata.

**Independent Test**: Select any task → verify all metadata fields render → toggle checklist item → close panel.

**Acceptance Scenarios**:

1. **Given** a task is selected, **When** the detail panel opens, **Then** the panel header shows: CatPill badge, bookmark icon (amber when starred), "…" more button, and "✕" close button.
2. **Given** the detail panel is open, **When** inspected, **Then** the task title renders at 22 px / 600 weight, preceded by a 26 px round checkbox.
3. **Given** the detail panel is open, **When** inspected, **Then** a 2-column metadata grid (70 px label / 1fr value) shows rows: 마감 (due date), 우선순위 (priority chip), 카테고리 (CatPill), 알림 (30분 전); the grid has a `--color-surface-secondary` background and 12 px border-radius.
4. **Given** a task has sub-tasks, **When** the detail panel renders, **Then** an "CHECKLIST N/M" eyebrow label, a percentage counter, a 4 px accent progress bar, and a checklist of square-checkboxes are shown.
5. **Given** the user clicks a checklist item, **When** it toggles, **Then** the item gets strikethrough styling, the progress bar width updates proportionally, and the fraction N/M in the header updates.
6. **Given** the detail panel renders, **When** the notes section is inspected, **Then** a "메모" eyebrow label appears above a secondary-surface textarea (min-height 60 px) showing the task's notes or a placeholder.
7. **Given** the detail panel renders, **When** the actions section is inspected, **Then** "첨부" and "위임" tertiary buttons appear on the left, and a danger-colored "삭제" ghost button appears on the right.
8. **Given** the user clicks "✕" or presses `Escape`, **When** the panel closes, **Then** the grid collapses back to `1fr` with a 200 ms ease transition.

---

### User Story 5 — Calendar Screen (Priority: P2)

A user browses tasks by date on a monthly or weekly calendar view.

**Why this priority**: Secondary navigation — complements the list views.

**Independent Test**: Click "캘린더" in sidebar (or press `C`) → monthly grid renders → today is highlighted.

**Acceptance Scenarios**:

1. **Given** the user navigates to Calendar, **When** the screen renders, **Then** a full-month grid is displayed with correct day-of-week headers (일 월 화 수 목 금 토).
2. **Given** the monthly grid renders, **When** inspected, **Then** weekend columns (토/일) use a distinct muted background color distinguishing them from weekdays.
3. **Given** the monthly grid renders, **When** today's date cell is inspected, **Then** the date number is enclosed in an accent-colored circle.
4. **Given** the user clicks a day cell with tasks, **When** the cell is active, **Then** task titles for that day are shown as chips or mini-rows within the cell.
5. **Given** a toggle control exists, **When** the user switches to Weekly view, **Then** a time-grid with hourly rows replaces the monthly grid, and a current-time indicator line appears on today's column.
6. **Given** the monthly view is visible, **When** the user clicks "이전" / "다음" navigation arrows, **Then** the grid updates to the previous/next month.

---

### User Story 6 — Stats Screen (Priority: P2)

A user reviews their productivity history and achievements.

**Why this priority**: Motivational/retention feature — drives habit loop.

**Independent Test**: Click "통계" → all stat widgets render with sample data.

**Acceptance Scenarios**:

1. **Given** the user navigates to Stats, **When** the screen renders, **Then** a "스트릭 히어로" hero section shows the 28-day consecutive completion streak with a large number and flame/trophy icon.
2. **Given** the Stats screen renders, **When** the weekly bar chart is inspected, **Then** 7 bars (Mon–Sun) are visible, each proportional to the number of tasks completed that day, with today's bar in accent color.
3. **Given** the Stats screen renders, **When** the activity heatmap is inspected, **Then** a 16-week grid of day cells is shown, cells colored by task density (light → accent-dark gradient).
4. **Given** the Stats screen renders, **When** the badge section is inspected, **Then** 6 achievement badges are shown: earned badges are fully colored, in-progress badges are muted/greyed with a progress indicator.
5. **Given** the Stats screen renders, **When** the category distribution section is inspected, **Then** a donut or bar chart shows task completion breakdown by category using each category's assigned color.
6. **Given** the Stats screen renders, **When** the "최근 완료" section is inspected, **Then** the last 5–10 completed tasks are listed with their title, category, and completion timestamp.

---

### User Story 7 — TweaksPanel: Live Theme & Appearance Control (Priority: P2)

A user customizes the app's visual theme in real-time without page reload.

**Why this priority**: Prototype fidelity requires all 4 tweak axes to work correctly.

**Independent Test**: Open Tweaks → toggle each control → verify immediate visual change across all visible elements.

**Acceptance Scenarios**:

1. **Given** the TweaksPanel is visible (bottom-right, always-on-top), **When** the user clicks "Dark", **Then** the entire app background, text, borders, and surfaces switch to dark-mode tokens within one animation frame.
2. **Given** "Dark" theme is active, **When** "Light" is clicked, **Then** all tokens revert to light-mode values.
3. **Given** the user clicks one of the 4 accent color swatches (Blue #006fee / Violet #7c3aed / Green #16a34a / Orange #ea580c), **When** applied, **Then** all `--color-accent` usages (sidebar highlight, checkbox fill, progress bar, primary button) update to the new color.
4. **Given** the user selects "Sharp" corners, **When** applied, **Then** all buttons, chips, inputs, and cards render with 4–6 px border-radius.
5. **Given** the user selects "Pill" corners, **When** applied, **Then** all buttons and chips render with 999 px (fully rounded) border-radius.
6. **Given** the user selects "Soft" corners (default), **When** applied, **Then** radii revert to design default values (8–12 px range).
7. **Given** "Compact" density is selected, **When** sidebar and list rows render, **Then** vertical padding per row is visibly reduced vs. "Spacious".
8. **Given** "Spacious" density is selected, **When** sidebar and list rows render, **Then** vertical padding per row is visibly increased, giving more breathing room.
9. **Given** the Screen dropdown is changed (Login / Main / 월간 / 통계), **When** selected, **Then** the app immediately navigates to that screen.

---

### Edge Cases

- What happens when a task list view is empty? → An empty-state illustration + contextual message is shown (e.g. "오늘 할 일이 없어요. 멋진 하루 보내세요!").
- What happens when a task title is very long? → The title truncates with ellipsis at the list row level; it wraps freely in the detail panel.
- What happens when a task has no sub-tasks? → The checklist section is hidden entirely in the detail panel.
- What happens when the viewport is narrower than 1100 px? → The design is desktop-optimized; below 1100 px, layout may not render optimally (acceptable for prototype).
- What happens when `prefers-reduced-motion` is set? → All CSS transitions are reduced to near-zero or removed.
- What happens when the user presses a keyboard shortcut while an input is focused? → Shortcuts are suppressed (no navigation triggered).

---

## Requirements *(mandatory)*

### Functional Requirements

#### Global / Shell
- **FR-001**: The app MUST load in a single HTML shell with a `<div id="root">` mount point, a `<title>` of "도담 · 할 일 관리", and Pretendard Variable loaded via CDN.
- **FR-002**: The app MUST expose a persistent TweaksPanel in the bottom-right corner above all other content at all times (Login, Main, Calendar, Stats).
- **FR-003**: The TweaksPanel MUST contain: Theme (Light/Dark), Accent (4 swatches), Corners (Sharp/Soft/Pill), Density (Compact/Spacious), and Screen navigation controls.
- **FR-004**: All CSS custom property mutations from TweaksPanel MUST apply to `document.documentElement` so every descendant element reflects the change.
- **FR-005**: Keyboard shortcuts MUST be active whenever the user is signed in and focus is not on an input/textarea/contenteditable element.

#### Login Screen
- **FR-010**: The Login screen MUST occupy the full viewport, divided into a left content column and a right preview area.
- **FR-011**: The left column MUST contain the 도담 logo mark, a welcome headline, a sub-headline, a "Google로 계속하기" button, and an "Apple로 계속하기" button.
- **FR-012**: The right column MUST display a stack of three rotated task-preview cards; each card is slightly offset in rotation and vertical position to create a depth effect.
- **FR-013**: Clicking a social login button MUST trigger the respective OAuth flow and, on success, navigate to the Main screen (오늘 view) and mark the user as signed in.

#### Sidebar (Main Screen)
- **FR-020**: The sidebar MUST be 248 px wide, full height, with a right border using `--color-border`.
- **FR-021**: The sidebar MUST render in order: brand header (logo + title + search + bell icons), search bar with `⌘K` badge, "뷰" section with 5 items, "둘러보기" section with 2 items, "카테고리" section with dynamic list, and a footer user row.
- **FR-022**: Each view item (오늘/예정/지연/받은편지함/완료) MUST show: icon, label, keyboard shortcut `[kbd]`, and a numeric count badge.
- **FR-023**: The "지연" view item MUST render its count badge and icon in `--color-danger`.
- **FR-024**: The active view item MUST have `--color-surface-secondary` background and bold (600) font weight.
- **FR-025**: Each category row MUST show a colored dot (10 px circle), the category name, and the count of incomplete tasks in that category.
- **FR-026**: The sidebar footer MUST show: Avatar (gradient circle with initials), display name, email (truncated), and a settings gear icon.
- **FR-027**: Sidebar density MUST be driven by the `density` prop: Compact = 7 px vertical padding per item, Spacious = 10 px.

#### Task List (Center Panel)
- **FR-030**: The center panel MUST fill available width (1fr) and full height with an internal scrollable content area.
- **FR-031**: The list header MUST show: view title (26 px / 600) + count (18 px / 500 / muted), date subtitle (14 px / muted), and right-side action buttons.
- **FR-032**: The quick-add row MUST appear at the top of the scrollable area, styled as a secondary-surface pill with a dashed-border circle icon, placeholder text, and `[N]` badge.
- **FR-033**: Groups MUST be separated by a labeled divider (uppercase, 12 px, 0.06em tracking, muted) showing the group name and count.
- **FR-034**: Each task row MUST contain: 22 px round checkbox, title line (15 px / 500), optional second line with CatPill + checklist fraction + truncated notes (12 px / muted), and a right cluster of time badge + priority chip + star toggle button.
- **FR-035**: The selected task row MUST have `--color-accent-soft` background; all other rows MUST show `--color-surface-secondary` only on hover.
- **FR-036**: Priority chip colors MUST be: P1(긴급) `--color-danger` / `--color-danger-soft`, P2(높음) `#f59e0b` / amber-soft, P3(보통) accent / accent-soft, P4(낮음) gray-500 / secondary.
- **FR-037**: The empty state MUST show a centered icon tile (56 px, 16 px radius, secondary surface) and a descriptive message.

#### Detail Panel (Right Panel)
- **FR-040**: The detail panel MUST be 400 px wide, full height, bordered on the left with `--color-border`, and scrollable.
- **FR-041**: The main layout grid MUST animate between `1fr` (no selection) and `1fr 400px` (task selected) over 200 ms ease.
- **FR-042**: The panel header row MUST show: CatPill, flex spacer, star IconBtn, more (…) IconBtn, close (✕) IconBtn.
- **FR-043**: Below the header, a row MUST show a 26 px RoundCheck and the task title at 22 px / 600 with `--tracking-tight`.
- **FR-044**: The metadata grid MUST be a 2-column CSS grid (70 px / 1fr), 10 px row gap, 14 px column gap, 13 px font, secondary-surface background, 12 px radius, with rows: 마감 / 우선순위 / 카테고리 / 알림.
- **FR-045**: The checklist section MUST show: "체크리스트" eyebrow label + fraction, percentage (right-aligned), a 4 px full-width progress bar (accent color, 999 px radius), then the list of SquareCheck items and a "+ 항목 추가" button.
- **FR-046**: The notes section MUST show: "메모" eyebrow label, a secondary-surface `pre-wrap` text block (min-height 60 px, 8 px radius).
- **FR-047**: The actions row MUST show: "첨부" and "위임" tertiary buttons (left), "삭제" ghost button with `--color-danger` (right), using `button--sm` size class.

#### Calendar Screen
- **FR-050**: The Calendar screen MUST render a monthly grid view by default.
- **FR-051**: The monthly grid MUST show 7 columns (일 월 화 수 목 금 토) with weekend columns visually differentiated.
- **FR-052**: Today's date MUST be shown with an accent-colored circle around the day number.
- **FR-053**: Tasks due on a given date MUST appear as compact chips or rows inside the corresponding day cell.
- **FR-054**: A toggle MUST allow switching between monthly and weekly (time-grid) views.
- **FR-055**: The weekly view MUST show hourly rows, day columns for the current week, and a horizontal rule at the current time on today's column.
- **FR-056**: Previous/next navigation arrows MUST move the calendar one month (or one week) at a time.

#### Stats Screen
- **FR-060**: The Stats screen MUST show 6 distinct sections: Streak Hero, Weekly Bar Chart, 16-Week Heatmap, Achievement Badges, Category Distribution, Recent Completions.
- **FR-061**: The Streak Hero MUST display the consecutive-days streak count prominently (large font, icon) and a motivational sub-label.
- **FR-062**: The weekly bar chart MUST show 7 bars (Mon–Sun), proportionally sized by completion count; today's bar uses accent color.
- **FR-063**: The activity heatmap MUST render a 16-column × 7-row grid; each cell's fill opacity reflects relative task density that day.
- **FR-064**: The 6 achievement badges MUST distinguish earned (full color) from in-progress (muted, with progress ring or percentage).
- **FR-065**: The category distribution section MUST render a proportional chart using each category's assigned color token.
- **FR-066**: The "최근 완료" list MUST show the 5–10 most recently completed tasks, each with title, category dot, and relative timestamp.

### Key Entities

- **Task**: id, title, category (work/personal/study/health/shop), priority (P1–P4), due (string), done (bool), starred (bool), notes (string), subs (SubTask[]), overdue (bool)
- **SubTask**: id, text, done (bool)
- **Category**: id, name, color (CSS variable reference)
- **Priority**: id, label, color, soft (background color)
- **View**: id (today/upcoming/overdue/inbox/done), name, icon, count
- **Theme settings**: theme (light/dark), accent (hex), rounded (sharp/soft/pill), density (compact/spacious)

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every screen (Login, Main, Calendar, Stats) renders without visible layout difference from the prototype screenshot when viewed at 1440 × 900 px.
- **SC-002**: All 8 TweaksPanel controls (2 themes × 4 accents × 3 corners × 2 densities) produce visually correct and immediate output within one animation frame of interaction.
- **SC-003**: All 5 keyboard shortcuts (1–5 for views, C for calendar, S for stats, M for main, Esc for deselect) work correctly when focus is outside an input.
- **SC-004**: The app's First Contentful Paint is under 2 seconds on a standard developer laptop.
- **SC-005**: Toggling a task's completion state (checkbox click) updates the count badge in the sidebar and header within 50 ms (no perceptible delay).
- **SC-006**: The detail panel open/close animation completes in exactly 200 ms and does not jank on a mid-range laptop.
- **SC-007**: 100% of task rows display correct priority chip colors matching the specification (P1 = danger red, P2 = amber, P3 = accent blue, P4 = gray).
- **SC-008**: Dark mode passes a visual contrast check: all body text achieves ≥ 4.5:1 contrast ratio against the dark background.
- **SC-009**: All four category color dots and pills render the correct color for each category (업무=red, 개인=yellow, 학습=blue, 건강=orange, 쇼핑=green).

---

## Assumptions

- **A-001**: The prototype targets desktop viewports ≥ 1100 px. Responsive/mobile layouts are out of scope for this implementation.
- **A-002**: Task data is seeded from the static `TODOS` array in `src/data/index.js`. Backend persistence via Supabase is out of scope for this spec.
- **A-003**: Social login (Google/Apple) buttons on the Login screen simulate authentication by setting a local signed-in flag; actual OAuth integration is out of scope.
- **A-004**: Pretendard Variable is loaded from CDN; if the font fails to load, the system sans-serif fallback is acceptable.
- **A-005**: The `colors_and_type.css` token file is the single source of truth for all design tokens; no hex literals appear in component code except where documented as intentional exceptions (e.g. amber `#f59e0b` for P2 priority).
- **A-006**: The `color-mix(in oklab, ...)` function is used for all dynamically computed color variants in dark mode; this requires a modern browser (Chrome 111+, Firefox 113+, Safari 16.2+).
- **A-007**: The TweaksPanel is always visible and interactable; it is not dismissable by the user (it is a prototype control, not a production settings panel).
- **A-008**: Calendar and Stats screens use static/generated sample data; live data sync is out of scope.
