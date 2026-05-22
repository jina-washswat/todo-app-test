# Implementation Plan: 도담 인증 및 클라우드 저장소

**Branch**: `002-auth-cloud-storage` | **Date**: 2026-05-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-auth-cloud-storage/spec.md`

---

## Summary

기존 프로토타입의 시뮬레이션 인증(setTimeout)과 정적 데이터(`src/data/index.js`)를 Supabase 실제 인증 + PostgreSQL 클라우드 저장소로 교체한다. 이미 설치된 `@supabase/supabase-js`와 `src/utils/supabase/client.js`를 활용하며, TDD 원칙에 따라 Vitest(단위/통합)와 Playwright(E2E) 테스트를 먼저 작성한 후 구현한다.

---

## Technical Context

**Language/Version**: JavaScript ES2022 (React 19, Node.js 22)

**Primary Dependencies**:
- `@supabase/supabase-js` ^2.106.1 (이미 설치됨)
- `vite` ^8.0.12 + `@vitejs/plugin-react` ^6.0.1 (이미 설치됨)
- `vitest` + `@testing-library/react` + `@testing-library/user-event` (추가 필요)
- `@playwright/test` (E2E, 추가 필요)
- `jsdom` (vitest 브라우저 환경, 추가 필요)

**Storage**: Supabase PostgreSQL (cloud) — `todos`, `subtasks` 테이블, Row Level Security

**Testing**:
- 단위/통합: Vitest + React Testing Library (소스 파일 옆에 `.test.jsx`)
- E2E: Playwright (`tests/e2e/`)

**Target Platform**: Web SPA, 데스크톱 ≥1100px, Vercel 배포

**Project Type**: Web Application (SPA, Vite + React)

**Performance Goals**: FCP ≤ 2s, 인터랙션 응답 ≤ 16ms, 인증 작업 ≤ 3s (SC-006)

**Constraints**:
- TypeScript 없음
- 새로운 heavy dependency(>50KB gzip) 금지 (constitution V)
- 기존 CSS 커스텀 프로퍼티 시스템 유지 (constitution IV)
- TDD 필수: 테스트 먼저, 구현 나중 (constitution II)

**Scale/Scope**: 소규모 교육 환경 (~30명 동시 사용자), 단일 역할

---

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| **I. Code Quality** | `useAuth`, `useTodos` 훅은 단일 책임. App.jsx는 50→~80줄로 증가 예상 — auth state 추가로 불가피, 허용 범위 내. 매직 넘버 없음. | ✅ PASS |
| **II. Testing Standards** | Vitest + RTL 추가 필요. 모든 신규 컴포넌트/훅에 render/interaction/state 테스트 작성. E2E (Playwright)로 User Story 1–7 전체 커버. `it.skip` 금지. | ✅ PASS — 테스트 인프라 추가 필요 |
| **III. UX Consistency** | 로그인 화면 UI 변경 최소화. 가입 폼은 기존 로그인 폼 레이아웃 재사용. 오류 메시지는 기존 디자인 토큰 색상 사용. 로그아웃 버튼은 Sidebar 기존 사용자 영역에 추가. | ✅ PASS |
| **IV. Design Token Compliance** | 신규 요소(오류 메시지, 로딩 스피너 등) 모두 `var(--color-*)` 사용. hex 리터럴 금지. | ✅ PASS |
| **V. Performance** | `@supabase/supabase-js` 이미 설치됨 — 번들 증가 없음. Playwright는 devDependency. `onAuthStateChange` 구독은 단일 리스너. | ✅ PASS |

**Gate Result**: PASS — Phase 0으로 진행 가능

---

## Project Structure

### Documentation (this feature)

```text
specs/002-auth-cloud-storage/
├── plan.md              # 이 파일
├── research.md          # Phase 0 산출물
├── data-model.md        # Phase 1 산출물
├── quickstart.md        # Phase 1 산출물
├── contracts/           # Phase 1 산출물 (supabase-schema.sql)
└── tasks.md             # Phase 2 산출물 (/speckit-tasks 별도 실행)
```

### Source Code (수정 대상 파일)

```text
# 기존 파일 — 수정
src/
├── App.jsx                          ← signedIn → session (Supabase 세션)
├── components/
│   ├── Sidebar.jsx                  ← 로그아웃 버튼 추가 (사용자 행 하단)
│   └── screens/
│       └── ScreenLogin.jsx          ← 실 인증 연결, 가입 폼 추가
└── data/
    └── index.js                     ← TODOS 목업 제거, CATEGORIES/PRIORITIES/VIEWS 유지

# 신규 파일 — 추가
src/
├── hooks/
│   ├── useAuth.js                   ← Supabase auth 래퍼
│   ├── useAuth.test.js              ← 단위 테스트
│   ├── useTodos.js                  ← Supabase todos CRUD
│   └── useTodos.test.js             ← 단위 테스트
└── components/
    └── screens/
        └── ScreenLogin.test.jsx     ← 로그인/가입 폼 테스트

# E2E 테스트 — 신규 디렉토리
tests/
└── e2e/
    ├── auth.spec.js                 ← 회원가입/로그인/로그아웃 E2E
    ├── data-isolation.spec.js       ← 사용자별 데이터 격리 E2E
    └── regression.spec.js           ← 기존 기능 회귀 E2E

# Vercel 배포
vercel.json                          ← SPA rewrites 설정 (신규)
.env.example                         ← 환경변수 예시 (신규)
```

**Structure Decision**: 단일 프로젝트 구조 유지 (Option 1). `src/hooks/`를 신설하여 인증/데이터 로직 분리. E2E 테스트는 `tests/e2e/`에 별도 분리 (단위 테스트와 성격이 다름).

---

## Complexity Tracking

*Constitution Check 위반 없음 — 이 표는 해당 없음*
