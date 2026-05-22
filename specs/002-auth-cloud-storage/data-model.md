# Data Model: 도담 인증 및 클라우드 저장소

**Feature**: `002-auth-cloud-storage` | **Date**: 2026-05-22

---

## Entities

### 1. User (사용자)

Supabase Auth가 관리하는 내장 테이블 (`auth.users`). 별도 `public.users` 테이블 불필요.

| 필드 | 타입 | 설명 |
|------|------|------|
| `id` | `uuid` | Primary key (auth.uid()) |
| `email` | `text` | 이메일 주소 (unique) |
| `created_at` | `timestamptz` | 계정 생성일 |

**Notes**:
- Google OAuth 사용자는 같은 테이블에 저장됨 (`provider: 'google'`)
- 비밀번호는 Supabase가 bcrypt로 해시 저장 (앱에 노출 안 됨)

---

### 2. Todo (할 일)

기존 정적 데이터 모델을 Supabase 테이블로 전환. `user_id` FK 추가.

| 필드 | 타입 | 제약 | 설명 |
|------|------|------|------|
| `id` | `uuid` | PK, DEFAULT gen_random_uuid() | 고유 식별자 |
| `user_id` | `uuid` | NOT NULL, FK → auth.users(id) ON DELETE CASCADE | 소유자 |
| `title` | `text` | NOT NULL, length ≥ 1 | 할 일 제목 |
| `category` | `text` | CHECK IN ('work','personal','study','health','shop') | 카테고리 |
| `priority` | `text` | CHECK IN ('P1','P2','P3','P4') | 우선순위 |
| `due_date` | `timestamptz` | NULLABLE | 마감일시 |
| `due_label` | `text` | NULLABLE | 표시용 마감 레이블 (예: "오늘 14:00") |
| `done` | `boolean` | NOT NULL, DEFAULT false | 완료 여부 |
| `starred` | `boolean` | NOT NULL, DEFAULT false | 즐겨찾기 |
| `notes` | `text` | NULLABLE, DEFAULT '' | 메모 |
| `created_at` | `timestamptz` | NOT NULL, DEFAULT now() | 생성일시 |
| `updated_at` | `timestamptz` | NOT NULL, DEFAULT now() | 수정일시 |

**Indexes**:
- `(user_id)` — 사용자별 조회
- `(user_id, done)` — 완료/미완료 필터
- `(user_id, due_date)` — 날짜 기반 뷰 (오늘/예정/지연)

---

### 3. Subtask (하위 항목)

| 필드 | 타입 | 제약 | 설명 |
|------|------|------|------|
| `id` | `uuid` | PK, DEFAULT gen_random_uuid() | 고유 식별자 |
| `todo_id` | `uuid` | NOT NULL, FK → todos(id) ON DELETE CASCADE | 상위 할 일 |
| `title` | `text` | NOT NULL | 하위 항목 제목 |
| `done` | `boolean` | NOT NULL, DEFAULT false | 완료 여부 |
| `sort_order` | `integer` | NOT NULL, DEFAULT 0 | 정렬 순서 |

---

## State Transitions

### Todo 완료 상태

```
done: false  ──[toggle]──►  done: true
done: true   ──[toggle]──►  done: false
```

### 인증 세션 상태

```
(없음)  ──[signUp/signIn]──►  SIGNED_IN (session)
SIGNED_IN  ──[signOut]──►  SIGNED_OUT
SIGNED_IN  ──[token refresh]──►  TOKEN_REFRESHED (자동)
SIGNED_IN  ──[세션 만료]──►  SIGNED_OUT
```

---

## Validation Rules

| 규칙 | 위치 | 설명 |
|------|------|------|
| 이메일 형식 | 클라이언트 + DB | HTML5 email 타입 + Supabase 내장 검증 |
| 비밀번호 최소 8자 | 클라이언트 | 앱 레벨 검증 (Supabase 기본은 6자) |
| 비밀번호 확인 일치 | 클라이언트 | 가입 폼에서만 확인 |
| todo.title 비어있으면 안 됨 | 클라이언트 + DB | CHECK (length(title) > 0) |
| category 유효값 | DB | CHECK 제약 |
| priority 유효값 | DB | CHECK 제약 |

---

## JavaScript 데이터 표현 (프론트엔드)

```js
// 기존 목업 데이터 구조와 최대한 호환 유지
// src/data/index.js의 TODOS 배열과 동일한 shape

const todo = {
  id: 'uuid-string',
  user_id: 'uuid-string',   // ← 신규 필드
  title: 'string',
  category: 'work' | 'personal' | 'study' | 'health' | 'shop',
  priority: 'P1' | 'P2' | 'P3' | 'P4',
  due_date: 'ISO8601 string | null',
  due_label: 'string | null',  // 표시용
  done: false,
  starred: false,
  notes: '',
  created_at: 'ISO8601 string',
  updated_at: 'ISO8601 string',
  subtasks: [                  // ← JOIN으로 함께 로드
    { id: 'uuid', todo_id: 'uuid', title: 'string', done: false, sort_order: 0 }
  ],
}
```

**Migration 전략**:
- `src/data/index.js`의 `TODOS` 배열은 삭제
- `CATEGORIES`, `PRIORITIES`, `VIEWS` 상수는 유지 (UI 렌더링에 사용)
- 기존 컴포넌트(`ScreenMain`, `Sidebar`)에서 `todos` prop 타입은 그대로 유지

---

## Entity 관계도

```
auth.users (Supabase 관리)
    │
    │ 1:N (user_id FK)
    ▼
public.todos
    │
    │ 1:N (todo_id FK)
    ▼
public.subtasks
```
