import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_KEY

// Admin client — service role key (테스트 전용, 절대 클라이언트 환경변수에 넣지 않음)
const adminSupabase = createClient(supabaseUrl, serviceKey)

export async function createTestUser(email, password) {
  const { data, error } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error) throw error
  return data.user
}

export async function deleteTestUser(userId) {
  const { error } = await adminSupabase.auth.admin.deleteUser(userId)
  if (error) throw error
}

export async function signInViaAPI(page, email, password) {
  const { data, error } = await adminSupabase.auth.signInWithPassword({ email, password })
  if (error) throw error

  // Playwright: localStorage에 세션 주입
  await page.goto('/')
  await page.evaluate(([url, , session]) => {
    const storageKey = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`
    localStorage.setItem(storageKey, JSON.stringify(session))
  }, [supabaseUrl, serviceKey, data.session])
  await page.reload()
  return data.session
}
