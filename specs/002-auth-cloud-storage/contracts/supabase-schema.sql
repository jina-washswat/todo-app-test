-- =============================================================
-- 도담 Todo App — Supabase 데이터베이스 스키마
-- Feature: 002-auth-cloud-storage
-- Date: 2026-05-22
--
-- 실행 방법:
--   Supabase Dashboard → SQL Editor → 이 파일 전체 붙여넣기 후 실행
-- =============================================================

-- ---------------------------------------------------------------
-- 1. todos 테이블
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.todos (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       text        NOT NULL CHECK (length(title) > 0),
  category    text        CHECK (category IN ('work', 'personal', 'study', 'health', 'shop')),
  priority    text        CHECK (priority IN ('P1', 'P2', 'P3', 'P4')),
  due_date    timestamptz,
  due_label   text,
  done        boolean     NOT NULL DEFAULT false,
  starred     boolean     NOT NULL DEFAULT false,
  notes       text        DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------
-- 2. subtasks 테이블
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subtasks (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  todo_id     uuid        NOT NULL REFERENCES public.todos(id) ON DELETE CASCADE,
  title       text        NOT NULL CHECK (length(title) > 0),
  done        boolean     NOT NULL DEFAULT false,
  sort_order  integer     NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------
-- 3. Indexes
-- ---------------------------------------------------------------
CREATE INDEX IF NOT EXISTS todos_user_id_idx        ON public.todos(user_id);
CREATE INDEX IF NOT EXISTS todos_user_done_idx      ON public.todos(user_id, done);
CREATE INDEX IF NOT EXISTS todos_user_due_date_idx  ON public.todos(user_id, due_date);
CREATE INDEX IF NOT EXISTS subtasks_todo_id_idx     ON public.subtasks(todo_id);

-- ---------------------------------------------------------------
-- 4. updated_at 자동 갱신 트리거
-- ---------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS todos_set_updated_at ON public.todos;
CREATE TRIGGER todos_set_updated_at
  BEFORE UPDATE ON public.todos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------
-- 5. Row Level Security 활성화
-- ---------------------------------------------------------------
ALTER TABLE public.todos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subtasks ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------
-- 6. todos RLS 정책 — 소유자만 CRUD
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "todos_select_own"  ON public.todos;
DROP POLICY IF EXISTS "todos_insert_own"  ON public.todos;
DROP POLICY IF EXISTS "todos_update_own"  ON public.todos;
DROP POLICY IF EXISTS "todos_delete_own"  ON public.todos;

CREATE POLICY "todos_select_own"
  ON public.todos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "todos_insert_own"
  ON public.todos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "todos_update_own"
  ON public.todos FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "todos_delete_own"
  ON public.todos FOR DELETE
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- 7. subtasks RLS 정책 — 상위 todo 소유자만 접근
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "subtasks_select_via_todo"  ON public.subtasks;
DROP POLICY IF EXISTS "subtasks_insert_via_todo"  ON public.subtasks;
DROP POLICY IF EXISTS "subtasks_update_via_todo"  ON public.subtasks;
DROP POLICY IF EXISTS "subtasks_delete_via_todo"  ON public.subtasks;

CREATE POLICY "subtasks_select_via_todo"
  ON public.subtasks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.todos
      WHERE todos.id = subtasks.todo_id
        AND todos.user_id = auth.uid()
    )
  );

CREATE POLICY "subtasks_insert_via_todo"
  ON public.subtasks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.todos
      WHERE todos.id = subtasks.todo_id
        AND todos.user_id = auth.uid()
    )
  );

CREATE POLICY "subtasks_update_via_todo"
  ON public.subtasks FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.todos
      WHERE todos.id = subtasks.todo_id
        AND todos.user_id = auth.uid()
    )
  );

CREATE POLICY "subtasks_delete_via_todo"
  ON public.subtasks FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.todos
      WHERE todos.id = subtasks.todo_id
        AND todos.user_id = auth.uid()
    )
  );
