import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAuth } from './useAuth'

// useAuth가 내부적으로 import하는 supabase client를 목으로 교체
vi.mock('../utils/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
  },
}))

import { supabase } from '../utils/supabase/client'

const mockUser = { id: 'user-123', email: 'test@example.com' }
const mockSession = { user: mockUser, access_token: 'token-abc' }

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // 기본: 세션 없음
    supabase.auth.getSession.mockResolvedValue({ data: { session: null }, error: null })
    supabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    })
  })

  it('초기 상태: session null, loading true → false', async () => {
    const { result } = renderHook(() => useAuth())

    // 마운트 직후 loading true
    expect(result.current.loading).toBe(true)

    // getSession 완료 후 loading false
    await act(async () => {})
    expect(result.current.loading).toBe(false)
    expect(result.current.session).toBeNull()
  })

  it('signUp 성공 시 오류 없이 반환', async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: mockUser, session: mockSession },
      error: null,
    })

    const { result } = renderHook(() => useAuth())
    await act(async () => {})

    let signUpResult
    await act(async () => {
      signUpResult = await result.current.signUp('test@example.com', 'password123')
    })

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    })
    expect(signUpResult.error).toBeNull()
  })

  it('signUp 중복 이메일 → 한국어 오류 메시지', async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'User already registered' },
    })

    const { result } = renderHook(() => useAuth())
    await act(async () => {})

    let signUpResult
    await act(async () => {
      signUpResult = await result.current.signUp('existing@example.com', 'password123')
    })

    expect(signUpResult.error).toBe('이미 사용 중인 이메일입니다')
  })

  it('signIn 성공 시 오류 없이 반환', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: mockUser, session: mockSession },
      error: null,
    })

    const { result } = renderHook(() => useAuth())
    await act(async () => {})

    let signInResult
    await act(async () => {
      signInResult = await result.current.signIn('test@example.com', 'password123')
    })

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    })
    expect(signInResult.error).toBeNull()
  })

  it('signIn 잘못된 자격 증명 → 한국어 오류 메시지', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials' },
    })

    const { result } = renderHook(() => useAuth())
    await act(async () => {})

    let signInResult
    await act(async () => {
      signInResult = await result.current.signIn('test@example.com', 'wrongpassword')
    })

    expect(signInResult.error).toBe('이메일 또는 비밀번호가 올바르지 않습니다')
  })

  it('signOut 후 session null', async () => {
    supabase.auth.getSession.mockResolvedValue({ data: { session: mockSession }, error: null })
    supabase.auth.signOut.mockResolvedValue({ error: null })

    let authChangeCallback
    supabase.auth.onAuthStateChange.mockImplementation((cb) => {
      authChangeCallback = cb
      return { data: { subscription: { unsubscribe: vi.fn() } } }
    })

    const { result } = renderHook(() => useAuth())
    await act(async () => {})

    await act(async () => {
      await result.current.signOut()
      // onAuthStateChange가 SIGNED_OUT 이벤트 발생 시뮬레이션
      authChangeCallback('SIGNED_OUT', null)
    })

    expect(result.current.session).toBeNull()
  })

  it('onAuthStateChange 구독 해제 (unmount 시 cleanup)', async () => {
    const unsubscribeMock = vi.fn()
    supabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: unsubscribeMock } },
    })

    const { unmount } = renderHook(() => useAuth())
    await act(async () => {})

    unmount()
    expect(unsubscribeMock).toHaveBeenCalledOnce()
  })
})
