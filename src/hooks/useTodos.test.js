import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTodos } from './useTodos'

vi.mock('../utils/supabase/client', () => {
  const mockFrom = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue({ data: [], error: null }),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
  }
  return {
    supabase: {
      from: vi.fn(() => mockFrom),
    },
  }
})

import { supabase } from '../utils/supabase/client'

const USER_ID = 'user-123'

const mockTodo = {
  id: 'todo-1',
  user_id: USER_ID,
  title: '테스트 할 일',
  category: 'work',
  priority: 'P3',
  done: false,
  starred: false,
  notes: '',
  due_date: null,
  due_label: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  subtasks: [],
}

describe('useTodos', () => {
  let mockChain

  beforeEach(() => {
    vi.clearAllMocks()
    // 기본 체인 설정
    mockChain = {
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [mockTodo], error: null }),
      single: vi.fn().mockResolvedValue({ data: mockTodo, error: null }),
    }
    supabase.from.mockReturnValue(mockChain)
  })

  it('userId 없으면 fetch하지 않음', () => {
    renderHook(() => useTodos(null))
    expect(supabase.from).not.toHaveBeenCalled()
  })

  it('userId로 todos fetch (subtasks JOIN 포함)', async () => {
    const { result } = renderHook(() => useTodos(USER_ID))

    await act(async () => {})

    expect(supabase.from).toHaveBeenCalledWith('todos')
    expect(mockChain.select).toHaveBeenCalledWith('*, subtasks(*)')
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].title).toBe('테스트 할 일')
  })

  it('createTodo → DB insert 호출', async () => {
    mockChain.single.mockResolvedValue({ data: mockTodo, error: null })
    const { result } = renderHook(() => useTodos(USER_ID))
    await act(async () => {})

    await act(async () => {
      await result.current.createTodo({ title: '새 할 일', category: 'work' })
    })

    expect(supabase.from).toHaveBeenCalledWith('todos')
    expect(mockChain.insert).toHaveBeenCalled()
  })

  it('toggleDone → DB update 호출', async () => {
    const { result } = renderHook(() => useTodos(USER_ID))
    await act(async () => {})

    await act(async () => {
      await result.current.toggleDone('todo-1', true)
    })

    expect(supabase.from).toHaveBeenCalledWith('todos')
    expect(mockChain.update).toHaveBeenCalledWith(expect.objectContaining({ done: true }))
  })

  it('deleteTodo → DB delete 호출', async () => {
    const { result } = renderHook(() => useTodos(USER_ID))
    await act(async () => {})

    await act(async () => {
      await result.current.deleteTodo('todo-1')
    })

    expect(supabase.from).toHaveBeenCalledWith('todos')
    expect(mockChain.delete).toHaveBeenCalled()
  })

  it('fetch 후 loading false', async () => {
    const { result } = renderHook(() => useTodos(USER_ID))
    expect(result.current.loading).toBe(true)

    await act(async () => {})
    expect(result.current.loading).toBe(false)
  })
})
