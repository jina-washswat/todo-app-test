# Tasks: 도담 인증 및 클라우드 저장소

**Input**: Design documents from `specs/002-auth-cloud-storage/`

**Prerequisites**: plan.md ✅ · spec.md ✅ · research.md ✅ · data-model.md ✅ · contracts/ ✅

**TDD**: 모든 구현 작업은 테스트를 먼저 RED 상태로 작성한 뒤 구현합니다 (constitution II)

**Format**: `- [ ] [TaskID] [P?] [Story?] 설명 — 파일경로`
- **[P]** = 병렬 실행 가능 (다른 파일, 서로 의존 없음)
- **[USn]** = User Story n에 해당하는 작업
- E2E 테스트는 `tests/e2e/` · 단위/통합 테스트는 소스 파일 옆 `.test.jsx`

---

## Phase 1: Setup (테스트 인프라 + 배포 설정)

**Purpose**: TDD를 위한 테스트 환경과 Vercel 배포 설정 구성

- [x] T001 테스트 의존성 설치 — `package.json` (`npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`)
- [x] T002 Playwright 설치 — `package.json` (`npm install -D @playwright/test && npx playwright install chromium`)
- [x] T003 [P] Vitest 설정 추가 (environment: jsdom, globals, setupFiles) — `vite.config.js`
- [x] T004 [P] 테스트 전역 setup 파일 생성 (jest-dom import) — `tests/setup.js`
- [x] T005 [P] npm 테스트 스크립트 추가 (test, test:e2e) — `package.json`
- [x] T006 [P] Playwright 기본 설정 파일 생성 (baseURL: localhost:5173) — `playwright.config.js`
- [x] T007 [P] Vercel SPA rewrite 설정 생성 — `vercel.json`
- [x] T008 [P] 환경변수 예시 파일 생성 — `.env.example`
- [x] T009 [P] .gitignore에 .env, .env.test, .env.local 추가 — `.gitignore`

**Checkpoint**: `npm run test`가 "no test files found"으로 정상 실행됨

---

## Phase 2: Foundational (공통 기반 — 모든 User Story의 전제 조건)

**Purpose**: DB 스키마, 인증 훅, 테스트 목 등 모든 User Story가 공유하는 기반

**⚠️ CRITICAL**: 이 Phase가 완료되기 전까지 어떤 User Story 작업도 시작할 수 없음

- [x] T010 Supabase DB 스키마 적용 — Supabase Dashboard SQL Editor에서 `specs/002-auth-cloud-storage/contracts/supabase-schema.sql` 실행
- [ ] T011 Supabase Auth 이메일 확인 비활성화 — Supabase Dashboard → Authentication → Settings → "Confirm email" 해제
- [x] T012 [P] Supabase 클라이언트 Vitest 목 생성 (signUp, signInWithPassword, signOut, onAuthStateChange 스텁) — `tests/__mocks__/supabase/client.js`
- [x] T013 [P] E2E 테스트 사용자 헬퍼 생성 (Supabase Admin API로 테스트 계정 생성/삭제) — `tests/e2e/helpers/auth.js`
- [ ] T014 [P] E2E 환경변수 설정 안내 확인 — `.env.test` 파일 생성 (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_KEY)
- [x] T015 useAuth 훅 단위 테스트 작성 — RED 상태 확인 필수 (`src/hooks/useAuth.test.js`)
  - signUp 성공 시 세션 반환 테스트
  - signUp 중복 이메일 오류 테스트
  - signInWithPassword 성공/실패 테스트
  - signOut 후 session null 테스트
  - onAuthStateChange 구독/해제 테스트
- [x] T016 useAuth 훅 구현 — GREEN (T015 통과) (`src/hooks/useAuth.js`)
  - `signUp(email, password)` — 한국어 오류 메시지 매핑 포함
  - `signIn(email, password)` — 한국어 오류 메시지 매핑 포함
  - `signOut()`
  - `session` 상태 (null = 비로그인)
  - `loading` 상태

**Checkpoint**: `npm run test` → T015 테스트 전부 GREEN, DB에 todos/subtasks 테이블 + RLS 정책 확인됨

---

## Phase 3: User Story 1 — 이메일 회원가입 (Priority: P1) 🎯 MVP 시작점

**Goal**: 새 사용자가 이메일+비밀번호로 계정을 만들고 메인 앱으로 이동할 수 있다

**Independent Test**: 새 이메일로 회원가입 → 메인 화면 표시 → 동일 이메일 재가입 시 오류 메시지 확인

### Tests — 먼저 작성, RED 확인 후 구현

- [ ] T017 [P] [US1] ScreenLogin 회원가입 폼 단위 테스트 작성 — RED (`src/components/screens/ScreenLogin.test.jsx`)
  - "가입하기" 탭 클릭 시 회원가입 폼 렌더 테스트
  - 이메일 형식 오류 메시지 표시 테스트
  - 비밀번호 8자 미만 오류 메시지 표시 테스트
  - 비밀번호 확인 불일치 오류 메시지 표시 테스트
  - signUp 호출 및 로딩 상태 테스트
- [ ] T018 [P] [US1] E2E 회원가입 시나리오 작성 — RED (`tests/e2e/auth.spec.js` describe('회원가입') 블록)
  - 유효한 정보로 회원가입 → 메인 화면 이동
  - 중복 이메일 → 오류 메시지 표시
  - 비밀번호 8자 미만 → 오류 메시지 표시
  - 비밀번호 확인 불일치 → 오류 메시지 표시

### Implementation

- [ ] T019 [US1] ScreenLogin에 로그인/회원가입 탭 토글 추가 (기존 디자인 레이아웃 유지) — `src/components/screens/ScreenLogin.jsx`
- [ ] T020 [US1] 회원가입 폼 필드 추가 (이메일, 비밀번호, 비밀번호 확인) — `src/components/screens/ScreenLogin.jsx`
- [ ] T021 [US1] 클라이언트 유효성 검증 구현 (이메일 형식, 비밀번호 8자+, 확인 일치) — `src/components/screens/ScreenLogin.jsx`
- [ ] T022 [US1] useAuth.signUp 호출 연결 + 성공 시 onSignIn 콜백 — `src/components/screens/ScreenLogin.jsx`

**Checkpoint**: 새 이메일로 회원가입 → 메인 화면 이동. 중복/형식오류 → 한국어 에러 표시. E2E T018 GREEN.

---

## Phase 4: User Story 2 — 이메일 로그인 (Priority: P1)

**Goal**: 기존 계정 사용자가 이메일+비밀번호로 로그인하여 자신의 할 일 목록에 접근할 수 있다

**Independent Test**: 등록된 계정으로 로그인 → 메인 화면 + 이전 할 일 표시. 틀린 비밀번호 → 오류 메시지.

### Tests — 먼저 작성, RED 확인 후 구현

- [ ] T023 [P] [US2] ScreenLogin 로그인 폼 단위 테스트 추가 — RED (`src/components/screens/ScreenLogin.test.jsx`)
  - signInWithPassword 호출 테스트
  - 잘못된 자격 증명 오류 메시지 테스트
  - 로딩 중 버튼 비활성화 테스트
- [ ] T024 [P] [US2] E2E 로그인 시나리오 작성 — RED (`tests/e2e/auth.spec.js` describe('로그인') 블록)
  - 올바른 자격 증명 → 메인 화면 이동
  - 잘못된 비밀번호 → 오류 메시지 3초 내 표시
  - 미등록 이메일 → 오류 메시지 표시
  - 로그인 성공 후 이전 세션 할 일 데이터 표시

### Implementation

- [ ] T025 [US2] ScreenLogin 로그인 폼에서 시뮬레이션(setTimeout) 제거 후 useAuth.signIn 연결 — `src/components/screens/ScreenLogin.jsx`
- [ ] T026 [US2] App.jsx의 `signedIn` 상태를 Supabase 세션으로 교체 (onAuthStateChange + getSession) — `src/App.jsx`
- [ ] T027 [US2] App.jsx 초기 auth 로딩 상태 처리 (세션 확인 중 로딩 스피너) — `src/App.jsx`

**Checkpoint**: 기존 계정으로 로그인 성공 → 메인 화면. 틀린 비밀번호 → 한국어 오류. E2E T024 GREEN.

---

## Phase 5: User Story 3 — 접근 제어 (Priority: P1)

**Goal**: 비로그인 상태에서 메인 화면 접근 시 즉시 로그인 화면으로 이동한다

**Independent Test**: 로그아웃 상태에서 앱 URL 직접 접근 → 로그인 화면 표시. 로그인 후 로그인 URL 접근 → 메인 화면.

### Tests — 먼저 작성, RED 확인 후 구현

- [ ] T028 [P] [US3] E2E 접근 제어 시나리오 작성 — RED (`tests/e2e/auth.spec.js` describe('접근 제어') 블록)
  - 비로그인 상태 → 메인 URL 접근 → 1초 내 로그인 화면
  - 로그아웃 후 뒤로 가기 → 메인 화면 접근 불가
  - 이미 로그인 → 로그인 URL 접근 → 메인 화면으로 이동

### Implementation

- [ ] T029 [US3] App.jsx에 인증 게이트 구현 (session 없음 → ScreenLogin, session 있음 → 메인 앱) — `src/App.jsx`
- [ ] T030 [US3] 인증 로딩 중 빈 화면 flash 방지 처리 (authLoading === true 시 null 또는 스켈레톤) — `src/App.jsx`

**Checkpoint**: 비로그인 URL 직접 접근 → 로그인 화면 리다이렉트. E2E T028 GREEN.

---

## Phase 6: User Story 4 — 사용자별 데이터 격리 + 클라우드 저장 (Priority: P1)

**Goal**: 로그인 사용자의 할 일이 클라우드에 저장되고, 자신의 데이터만 보인다

**Independent Test**: 사용자 A, B로 각각 로그인 → A 화면에서 B 데이터 0건 확인. A가 추가한 할 일이 다른 기기에서도 보임.

### Tests — 먼저 작성, RED 확인 후 구현

- [ ] T031 [P] [US4] useTodos 훅 단위 테스트 작성 — RED (`src/hooks/useTodos.test.js`)
  - userId로 todos fetch 테스트
  - createTodo → DB insert 테스트
  - toggleDone → DB update 테스트
  - deleteTodo → DB delete 테스트
  - RLS: userId 다른 todos 미반환 테스트 (목 수준)
- [ ] T032 [P] [US4] E2E 데이터 격리 시나리오 작성 — RED (`tests/e2e/data-isolation.spec.js`)
  - 사용자 A 로그인 → 할 일 추가 → B로 로그인 → A 할 일 0건 확인
  - A가 추가한 할 일이 다른 브라우저 세션에서도 보임
  - 신규 사용자 첫 로그인 → 빈 상태 화면 표시

### Implementation

- [ ] T033 [US4] useTodos 훅 구현 (Supabase 쿼리, subtasks JOIN 포함) — `src/hooks/useTodos.js`
  - `todos` 상태 + `loading` 상태
  - `fetchTodos(userId)` — `select('*, subtasks(*)')`
  - `createTodo(payload)` — insert
  - `updateTodo(id, changes)` — update
  - `deleteTodo(id)` — delete
  - `toggleDone(id, done)` — update done + updated_at
- [ ] T034 [US4] `src/data/index.js`에서 TODOS 목 배열 삭제 (CATEGORIES, PRIORITIES, VIEWS는 유지) — `src/data/index.js`
- [ ] T035 [US4] App.jsx에서 `useState(TODOS)` → `useTodos(session?.user?.id)` 교체 — `src/App.jsx`
- [ ] T036 [US4] ScreenMain을 비동기 useTodos 훅과 연동 (loading 상태 + 빈 상태 처리) — `src/components/screens/ScreenMain.jsx`
- [ ] T037 [US4] 신규 사용자 빈 상태 UI 추가 (할 일 없을 때 안내 메시지) — `src/components/screens/ScreenMain.jsx`

**Checkpoint**: 두 계정으로 각각 로그인 → 데이터 완전 격리. 추가한 할 일 새로고침 후에도 유지. E2E T032 GREEN.

---

## Phase 7: User Story 5 — Google 소셜 로그인 (Priority: P2)

**Goal**: 사용자가 Google 계정으로 별도 가입 없이 로그인할 수 있다

**Independent Test**: "Google로 로그인" 클릭 → Google 인증 흐름 시작. 완료 후 메인 화면. 동일 계정 재로그인 → 기존 데이터 표시.

### Tests — 먼저 작성, RED 확인 후 구현

- [ ] T038 [P] [US5] ScreenLogin Google 버튼 단위 테스트 작성 — RED (`src/components/screens/ScreenLogin.test.jsx` Google 섹션)
  - "Google로 로그인" 버튼 클릭 → signInWithOAuth 호출 테스트
  - 오류 시 오류 메시지 표시 테스트
- [ ] T039 [P] [US5] E2E Google 로그인 시나리오 작성 (실제 Google 인증은 skip, 버튼 동작만 검증) — `tests/e2e/auth.spec.js` describe('Google 로그인') 블록

### Implementation

- [ ] T040 [US5] Supabase Dashboard → Auth → Providers → Google 활성화 (Client ID/Secret 입력) — Supabase 설정
- [ ] T041 [US5] ScreenLogin의 Google 버튼에 signInWithOAuth 연결 (provider: 'google', redirectTo: window.location.origin) — `src/components/screens/ScreenLogin.jsx`
- [ ] T042 [US5] Apple 버튼 비활성화 처리 (disabled 스타일 + "준비 중" 툴팁) — `src/components/screens/ScreenLogin.jsx`

**Checkpoint**: Google 로그인 버튼 클릭 → OAuth 흐름 시작. 완료 후 메인 화면. E2E T039 GREEN (버튼 동작 범위).

---

## Phase 8: User Story 6 — 로그아웃 (Priority: P2)

**Goal**: 로그인된 사용자가 로그아웃하여 세션을 종료하고 로그인 화면으로 이동한다

**Independent Test**: 로그아웃 버튼 클릭 → 로그인 화면. 이후 메인 URL 접근 → 로그인 화면.

### Tests — 먼저 작성, RED 확인 후 구현

- [ ] T043 [P] [US6] Sidebar 로그아웃 단위 테스트 작성 — RED (`src/components/Sidebar.test.jsx`)
  - 로그아웃 버튼 렌더 테스트
  - 클릭 → signOut 호출 테스트
- [ ] T044 [P] [US6] E2E 로그아웃 시나리오 작성 — RED (`tests/e2e/auth.spec.js` describe('로그아웃') 블록)
  - 로그아웃 → 로그인 화면 이동
  - 로그아웃 후 메인 URL 접근 → 로그인 화면

### Implementation

- [ ] T045 [US6] Sidebar 하단 사용자 행에 로그아웃 버튼 추가 (기존 Avatar/이메일 행 내) — `src/components/Sidebar.jsx`
- [ ] T046 [US6] 로그아웃 버튼에 useAuth.signOut 연결 (App.jsx에서 signOut prop 전달) — `src/components/Sidebar.jsx`, `src/App.jsx`
- [ ] T047 [US6] 사이드바에 현재 로그인 사용자 이메일 표시 (session.user.email) — `src/components/Sidebar.jsx`

**Checkpoint**: Sidebar 로그아웃 버튼 클릭 → 세션 종료 → 로그인 화면. E2E T044 GREEN.

---

## Phase 9: User Story 7 — 기존 기능 회귀 없음 (Priority: P1)

**Goal**: 인증 추가 후에도 할 일 CRUD, 뷰 필터, TweaksPanel이 동일하게 동작한다

**Independent Test**: 로그인 후 할 일 추가/완료/삭제 전체 흐름 + 모든 뷰 탭 + TweaksPanel 변경이 정상 동작함을 확인

### Tests — 먼저 작성, RED 확인 후 구현

- [ ] T048 [P] [US7] E2E 회귀 테스트 작성 — RED (`tests/e2e/regression.spec.js`)
  - 로그인 후 할 일 추가 → 목록에 즉시 표시 + 새로고침 후 유지
  - 할 일 완료 처리 → 완료 뷰에서 확인
  - 오늘/예정/지연/받은편지함/완료 뷰 탭 전환 정상 동작
  - TweaksPanel 테마/색상 변경 즉시 반영
  - E2E 전체 흐름: 회원가입 → 로그인 → 할 일 추가 → 완료 처리 → 로그아웃
- [x] T049 [P] [US7] ScreenMain 단위 테스트 작성 (useTodos 훅 목 사용) — RED (`src/components/screens/ScreenMain.test.jsx`)
  - todos 렌더 테스트
  - toggleDone 호출 테스트
  - 빈 상태 표시 테스트

### Implementation

- [x] T050 [US7] ScreenMain의 할 일 추가/수정/삭제가 useTodos 훅을 통해 동작하도록 연결 확인 및 수정 — `src/components/screens/ScreenMain.jsx`
- [x] T051 [US7] 뷰 필터 로직이 클라우드 데이터에서 올바르게 동작하는지 확인 (due_date 기반 오늘/예정/지연 판별) — `src/components/screens/ScreenMain.jsx`
- [x] T052 [US7] TweaksPanel의 showLogin 설정 항목 제거 또는 비활성화 (실제 인증으로 대체됨) — `src/App.jsx`

**Checkpoint**: 로그인 후 모든 기존 기능 정상. E2E T048 전체 흐름 GREEN.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: 전체 품질 검증 및 배포 준비

- [x] T053 [P] 전체 단위/통합 테스트 실행 확인 — `npm run test` (모두 GREEN)
- [ ] T054 [P] 전체 E2E 테스트 실행 확인 — `npx playwright test` (모두 GREEN)
- [x] T055 [P] 한국어 오류 메시지 완성도 검토 (모든 Supabase 오류 코드 커버) — `src/hooks/useAuth.js`
- [x] T056 [P] ESLint 오류 수정 — `npm run lint`
- [ ] T057 Vercel 배포 및 환경변수 설정 확인 (Vercel Dashboard → Environment Variables)
- [ ] T058 Supabase Auth URL 설정 업데이트 (Site URL = 배포된 Vercel URL) — Supabase Dashboard
- [ ] T059 프로덕션 환경에서 Google OAuth 리다이렉트 URL 검증 — Google Cloud Console + Supabase Dashboard
- [x] T060 [P] quickstart.md 체크리스트 항목 완료 표시 — `specs/002-auth-cloud-storage/quickstart.md`

---

## Dependencies & Execution Order

### Phase 의존 관계

```
Phase 1 (Setup)
    │
    ▼
Phase 2 (Foundational) ← BLOCKS ALL USER STORIES
    │
    ├──► Phase 3 (US1: 회원가입)      ← Phase 2 완료 후 시작 가능
    ├──► Phase 4 (US2: 로그인)        ← Phase 3 완료 권장 (같은 파일)
    ├──► Phase 5 (US3: 접근 제어)     ← Phase 4 완료 후 (App.jsx 의존)
    ├──► Phase 6 (US4: 데이터 격리)   ← Phase 4 완료 후 (session 필요)
    ├──► Phase 7 (US5: Google OAuth)  ← Phase 3 완료 후 독립적
    ├──► Phase 8 (US6: 로그아웃)      ← Phase 4 완료 후 독립적
    └──► Phase 9 (US7: 회귀)          ← Phase 6 완료 후 (전체 통합)
         │
         ▼
    Phase 10 (Polish)
```

### User Story 파일 의존 관계

| Story | 주요 파일 | 선행 Story |
|-------|-----------|-----------|
| US1 (회원가입) | `ScreenLogin.jsx` | Foundational |
| US2 (로그인) | `ScreenLogin.jsx`, `App.jsx` | US1 (같은 파일) |
| US3 (접근 제어) | `App.jsx` | US2 |
| US4 (데이터 격리) | `useTodos.js`, `App.jsx`, `ScreenMain.jsx` | US2 |
| US5 (Google OAuth) | `ScreenLogin.jsx` | US1 |
| US6 (로그아웃) | `Sidebar.jsx`, `App.jsx` | US2 |
| US7 (회귀) | `ScreenMain.jsx`, `App.jsx` | US4 |

### 각 Story 내부 순서 (TDD)

```
테스트 작성 (RED) → 구현 (GREEN) → 리팩터 → Checkpoint 검증
```

---

## Parallel Opportunities

### Phase 1 병렬 실행 가능
```
T003 (vite.config.js) + T004 (tests/setup.js) + T005 (package.json scripts)
+ T006 (playwright.config.js) + T007 (vercel.json) + T008 (.env.example)
```

### Phase 2 병렬 실행 가능
```
T012 (Supabase mock) + T013 (E2E auth helper) + T014 (.env.test 설정)
```

### 각 Story: 테스트 병렬 작성
```
Phase 3: T017 (단위 테스트) + T018 (E2E 테스트)  → 동시 작성 가능
Phase 6: T031 (단위 테스트) + T032 (E2E 테스트)  → 동시 작성 가능
Phase 7: T038 (단위 테스트) + T039 (E2E 테스트)  → 동시 작성 가능
Phase 9: T048 (E2E 회귀)   + T049 (단위 테스트)  → 동시 작성 가능
```

---

## Implementation Strategy

### MVP First (US1 + US2 + US3)

1. Phase 1: Setup 완료
2. Phase 2: Foundational 완료 (DB + useAuth)
3. Phase 3: US1 — 이메일 회원가입 작동
4. Phase 4: US2 — 이메일 로그인 작동
5. Phase 5: US3 — 접근 제어 작동
6. **STOP and VALIDATE**: 친구에게 링크 공유 → 각자 가입 → 로그인 가능
7. Phase 6: US4 — 데이터 격리 (할 일이 각자만 보임)
8. **STOP and VALIDATE**: 핵심 목표 달성 — 배포 가능한 MVP

### Full Delivery (모든 Story)

9. Phase 7: US5 — Google 로그인
10. Phase 8: US6 — 로그아웃
11. Phase 9: US7 — 회귀 없음 검증
12. Phase 10: Polish + Vercel 배포

---

## Notes

- 모든 테스트는 구현 전 RED 상태를 확인 후 진행 (constitution II)
- `[P]` 표시 태스크는 서로 다른 파일이므로 병렬 실행 가능
- US1과 US2는 `ScreenLogin.jsx` 파일을 공유 — 순서대로 진행
- Supabase 오류 메시지는 모두 영어 → `useAuth.js`에서 한국어로 매핑
- E2E 테스트는 실제 Supabase에 테스트 사용자 생성 후 삭제 (`.env.test` 필수)
- Google OAuth E2E는 실제 인증 흐름 대신 버튼 동작 범위만 검증
- TweaksPanel의 `showLogin` 옵션 (T052)은 실제 인증 도입으로 불필요해짐
