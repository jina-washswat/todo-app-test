# Research: 도담 인증 및 클라우드 저장소

**Feature**: `002-auth-cloud-storage` | **Date**: 2026-05-22

---

## 1. Supabase Auth API 패턴 (React 19 + Vite)

**Decision**: `supabase.auth.onAuthStateChange()` 단일 리스너를 `App.jsx`에서 구독.
별도 Context Provider 불필요 — 앱 규모가 작고 auth state는 App 최상위에서만 필요.

**Rationale**:
- `supabase.auth.getSession()`은 초기 세션 확인용 (컴포넌트 마운트 시 1회)
- `onAuthStateChange('SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED', session)` → `setSession(session)` 으로 React state 동기화
- 구독 해제는 `useEffect` cleanup: `subscription.unsubscribe()`

**Alternatives considered**:
- Zustand/Jotai로 auth state 전역 관리 → 오버엔지니어링, 앱 규모 부적합
- React Context → 유효하나 불필요, 최상위 App에서 prop drilling이 1단계뿐

**Implementation pattern**:
```js
// App.jsx
const [session, setSession] = useState(null)
const [authLoading, setAuthLoading] = useState(true)

useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session)
    setAuthLoading(false)
  })
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session)
  })
  return () => subscription.unsubscribe()
}, [])
```

---

## 2. 이메일/비밀번호 인증

**Decision**: `signUp` + `signInWithPassword` 사용. 이메일 확인(confirm) 없이 즉시 로그인.

**Rationale**:
- Supabase Dashboard → Auth → Settings → "Confirm email" 비활성화 (교육 환경)
- `signUp` 성공 시 `session`이 즉시 반환됨 (확인 불필요 설정 시)

**API**:
```js
// 회원가입
const { data, error } = await supabase.auth.signUp({ email, password })

// 로그인
const { data, error } = await supabase.auth.signInWithPassword({ email, password })

// 로그아웃
const { error } = await supabase.auth.signOut()
```

**오류 처리**:
- `error.message` 한국어 매핑 필요 (Supabase 오류는 영어)
- 주요 코드: `"User already registered"` → "이미 사용 중인 이메일입니다"
- `"Invalid login credentials"` → "이메일 또는 비밀번호가 올바르지 않습니다"
- `"Password should be at least 6 characters"` → "비밀번호는 8자 이상이어야 합니다"

---

## 3. Google OAuth

**Decision**: `signInWithOAuth({ provider: 'google' })` — 리다이렉트 방식.

**Rationale**:
- Supabase가 OAuth 흐름 전체를 처리 (PKCE 포함)
- 콜백 URL: Supabase Dashboard에서 자동 처리됨
- Vercel 배포 시 Site URL을 `https://your-app.vercel.app`으로 설정 필요

**Setup 체크리스트**:
1. Google Cloud Console → OAuth 2.0 앱 생성
2. 승인된 리다이렉트 URI: `https://[project-ref].supabase.co/auth/v1/callback`
3. Supabase Dashboard → Auth → Providers → Google → Client ID/Secret 입력
4. Supabase Dashboard → Auth → URL Configuration → Site URL 설정

**API**:
```js
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: window.location.origin }
})
```

**Alternatives considered**:
- Apple 로그인 → spec 범위 외, UI 버튼은 있으나 비활성 상태 유지
- Popup 방식 → 팝업 차단 이슈, 리다이렉트 방식이 더 안정적

---

## 4. Row Level Security (RLS) 패턴

**Decision**: 모든 테이블에 RLS 활성화 + `auth.uid() = user_id` 정책.

**Rationale**:
- DB 레벨 격리가 애플리케이션 레벨보다 근본적으로 안전
- 클라이언트에서 `user_id` 필터를 실수로 빠뜨려도 보호됨
- Supabase anon key는 공개되어도 RLS로 보호

**Policy 구조**:
```sql
-- todos: 소유자만 CRUD
CREATE POLICY "todos_select_own"  ON todos FOR SELECT  USING (auth.uid() = user_id);
CREATE POLICY "todos_insert_own"  ON todos FOR INSERT  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "todos_update_own"  ON todos FOR UPDATE  USING (auth.uid() = user_id);
CREATE POLICY "todos_delete_own"  ON todos FOR DELETE  USING (auth.uid() = user_id);

-- subtasks: 상위 todo 소유자만 접근
CREATE POLICY "subtasks_select_via_todo"  ON subtasks FOR SELECT
  USING (EXISTS (SELECT 1 FROM todos WHERE todos.id = subtasks.todo_id AND todos.user_id = auth.uid()));
-- (insert/update/delete 동일 패턴)
```

---

## 5. React Query vs. 직접 fetch

**Decision**: React Query 없이 `useTodos` 커스텀 훅에서 직접 Supabase 쿼리.

**Rationale**:
- React Query > 50KB gzip → constitution V 위반
- Supabase JS SDK에 내장된 realtime subscription으로 충분
- 앱 규모가 작아 캐싱 레이어 불필요

**Pattern**:
```js
// useTodos.js
export function useTodos(userId) {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    supabase.from('todos').select('*, subtasks(*)').eq('user_id', userId)
      .then(({ data }) => { setTodos(data || []); setLoading(false) })
  }, [userId])

  // CRUD: createTodo, updateTodo, deleteTodo, toggleDone ...
  return { todos, loading, createTodo, updateTodo, deleteTodo, toggleDone }
}
```

---

## 6. Vitest + RTL 설정

**Decision**: `vitest` + `jsdom` + `@testing-library/react` + `@testing-library/user-event`.

**Rationale**:
- Constitution II 요구사항 (Vitest + RTL이 명시됨)
- `jsdom`으로 브라우저 환경 시뮬레이션
- `@testing-library/user-event` v14가 실제 이벤트 시뮬레이션에 더 정확

**vite.config.js 추가**:
```js
test: {
  environment: 'jsdom',
  globals: true,
  setupFiles: ['./tests/setup.js'],
}
```

**Supabase 모킹**: `vi.mock('../utils/supabase/client')` 로 Supabase 클라이언트 전체 모킹.

---

## 7. Playwright E2E 설정

**Decision**: Playwright를 `tests/e2e/`에 설치. 테스트 전용 Supabase 사용자 계정 사용.

**Rationale**:
- User Story별 E2E 시나리오가 스펙에 명시됨 (quality requirement)
- Playwright는 devDependency → 번들 크기 무관
- `@supabase/supabase-js` admin API(서비스 키)로 테스트 사용자 생성/삭제

**E2E 사용자 관리**:
```js
// tests/e2e/helpers/auth.js
import { createClient } from '@supabase/supabase-js'
const adminSupabase = createClient(url, process.env.SUPABASE_SERVICE_KEY)

export async function createTestUser(email, password) {
  const { data } = await adminSupabase.auth.admin.createUser({ email, password, email_confirm: true })
  return data.user
}
export async function deleteTestUser(userId) {
  await adminSupabase.auth.admin.deleteUser(userId)
}
```

**환경변수**: `SUPABASE_SERVICE_KEY`는 E2E 테스트 전용, `.env.test` 에 저장 (절대 커밋 금지)

---

## 8. Vercel 배포 설정

**Decision**: `vercel.json`에 SPA rewrite 추가. 환경변수는 Vercel Dashboard에서 설정.

**Rationale**:
- SPA는 모든 경로를 `index.html`로 rewrite해야 새로고침 시 404 방지
- Supabase URL/anon key는 `VITE_` prefix로 클라이언트 노출 (공개 가능)
- Service key는 절대 Vercel 클라이언트 환경변수에 넣지 않음

**vercel.json**:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

**필요한 Vercel 환경변수**:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

---

## 9. 해결된 NEEDS CLARIFICATION 항목

| 항목 | 결정 |
|------|------|
| 이메일 확인(verify) 필요 여부 | 불필요 — Supabase에서 비활성화 (교육 환경) |
| Apple 로그인 구현 여부 | 비활성 — spec 범위 외, UI 버튼은 유지하되 클릭 시 안내 문구 |
| 세션 만료 시간 | Supabase 기본값 (1시간 access token, 자동 refresh) |
| 비밀번호 최소 길이 | 8자 (spec FR-003 / Supabase 기본 6자보다 높은 앱 레벨 검증) |
| 테스트 환경 Supabase 분리 | 테스트 전용 사용자 계정 사용 (별도 Supabase 프로젝트 불필요) |
