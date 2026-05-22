import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabase/client'

// Supabase 영어 오류 메시지 → 한국어 매핑
function mapAuthError(message) {
  if (!message) return '알 수 없는 오류가 발생했습니다'
  if (message.includes('User already registered')) return '이미 사용 중인 이메일입니다'
  if (message.includes('Invalid login credentials')) return '이메일 또는 비밀번호가 올바르지 않습니다'
  if (message.includes('Email not confirmed')) return '이메일 인증이 필요합니다'
  if (message.includes('Password should be at least')) return '비밀번호는 8자 이상이어야 합니다'
  if (message.includes('Unable to validate email')) return '이메일 형식이 올바르지 않습니다'
  if (message.includes('User not found')) return '등록되지 않은 이메일입니다'
  if (message.includes('Too many requests')) return '잠시 후 다시 시도해 주세요'
  return message
}

export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 초기 세션 확인
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // 세션 변경 구독
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) return { error: mapAuthError(error.message) }
    return { data, error: null }
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: mapAuthError(error.message) }
    return { data, error: null }
  }

  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) return { error: mapAuthError(error.message) }
    return { error: null }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) return { error: mapAuthError(error.message) }
    return { error: null }
  }

  return {
    session,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
  }
}
