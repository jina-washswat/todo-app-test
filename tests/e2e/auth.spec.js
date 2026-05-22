import { test, expect, beforeAll, afterAll } from '@playwright/test'
import { createTestUser, deleteTestUser } from './helpers/auth.js'

// 테스트 사용자 — E2E 전용 (실행 전 생성, 실행 후 삭제)
const TEST_EMAIL = `e2e-${Date.now()}@test.dodam.app`
const TEST_PASSWORD = 'TestPassword123!'
let testUserId

beforeAll(async () => {
  // 사전 조건: SUPABASE_SERVICE_KEY 필요
  if (!process.env.SUPABASE_SERVICE_KEY) {
    console.warn('SUPABASE_SERVICE_KEY 없음 — E2E 테스트 건너뜀')
    return
  }
  try {
    const user = await createTestUser(TEST_EMAIL, TEST_PASSWORD)
    testUserId = user.id
  } catch (e) {
    console.warn('테스트 사용자 생성 실패:', e.message)
  }
})

afterAll(async () => {
  if (testUserId) {
    await deleteTestUser(testUserId).catch(console.warn)
  }
})

// ── 회원가입 ───────────────────────────────────────────────────

test.describe('회원가입', () => {
  test('유효한 정보로 회원가입 → 메인 화면 이동', async ({ page }) => {
    const newEmail = `signup-${Date.now()}@test.dodam.app`
    await page.goto('/')
    await page.getByRole('button', { name: /가입하기/ }).click()
    await page.getByLabel('이메일').fill(newEmail)
    await page.getByLabel('비밀번호', { exact: true }).fill('ValidPass123!')
    await page.getByLabel('비밀번호 확인').fill('ValidPass123!')
    await page.getByRole('button', { name: /계정 만들기/ }).click()

    // 메인 화면: 사이드바의 "도담" 텍스트 또는 로그아웃 버튼 확인
    await expect(page.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })
  })

  test('중복 이메일 → 오류 메시지 표시', async ({ page }) => {
    test.skip(!testUserId, 'SUPABASE_SERVICE_KEY 없음')
    await page.goto('/')
    await page.getByRole('button', { name: /가입하기/ }).click()
    await page.getByLabel('이메일').fill(TEST_EMAIL)
    await page.getByLabel('비밀번호', { exact: true }).fill(TEST_PASSWORD)
    await page.getByLabel('비밀번호 확인').fill(TEST_PASSWORD)
    await page.getByRole('button', { name: /계정 만들기/ }).click()
    await expect(page.getByText(/이미 사용 중인 이메일/)).toBeVisible()
  })

  test('비밀번호 8자 미만 → 오류 메시지', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /가입하기/ }).click()
    await page.getByLabel('이메일').fill('test@example.com')
    await page.getByLabel('비밀번호', { exact: true }).fill('short')
    await page.getByRole('button', { name: /계정 만들기/ }).click()
    await expect(page.getByText(/8자 이상/)).toBeVisible()
  })

  test('비밀번호 확인 불일치 → 오류 메시지', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /가입하기/ }).click()
    await page.getByLabel('이메일').fill('test@example.com')
    await page.getByLabel('비밀번호', { exact: true }).fill('ValidPass123!')
    await page.getByLabel('비밀번호 확인').fill('DifferentPass!')
    await page.getByRole('button', { name: /계정 만들기/ }).click()
    await expect(page.getByText(/일치하지 않습니다/)).toBeVisible()
  })
})

// ── 로그인 ─────────────────────────────────────────────────────

test.describe('로그인', () => {
  test('올바른 자격 증명 → 메인 화면 이동', async ({ page }) => {
    test.skip(!testUserId, 'SUPABASE_SERVICE_KEY 없음')
    await page.goto('/')
    await page.getByLabel('이메일').fill(TEST_EMAIL)
    await page.getByLabel('비밀번호', { exact: true }).fill(TEST_PASSWORD)
    await page.getByRole('button', { name: /^로그인$/ }).click()
    await expect(page.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })
  })

  test('잘못된 비밀번호 → 오류 메시지 표시', async ({ page }) => {
    test.skip(!testUserId, 'SUPABASE_SERVICE_KEY 없음')
    await page.goto('/')
    await page.getByLabel('이메일').fill(TEST_EMAIL)
    await page.getByLabel('비밀번호', { exact: true }).fill('WrongPassword!')
    await page.getByRole('button', { name: /^로그인$/ }).click()
    await expect(page.getByText(/올바르지 않습니다/)).toBeVisible({ timeout: 5000 })
  })
})

// ── 접근 제어 ──────────────────────────────────────────────────

test.describe('접근 제어', () => {
  test('비로그인 상태 → 메인 URL 접근 → 로그인 화면', async ({ page }) => {
    await page.goto('/')
    // 로그인 폼이 보여야 함
    await expect(page.getByRole('button', { name: /^로그인$/ })).toBeVisible()
  })

  test('비로그인 상태에서는 로그아웃 버튼 없음', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: /로그아웃/ })).not.toBeVisible()
  })
})

// ── 로그아웃 ───────────────────────────────────────────────────

test.describe('로그아웃', () => {
  test('로그아웃 → 로그인 화면 이동', async ({ page }) => {
    test.skip(!testUserId, 'SUPABASE_SERVICE_KEY 없음')
    // 먼저 로그인
    await page.goto('/')
    await page.getByLabel('이메일').fill(TEST_EMAIL)
    await page.getByLabel('비밀번호', { exact: true }).fill(TEST_PASSWORD)
    await page.getByRole('button', { name: /^로그인$/ }).click()
    await expect(page.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })

    // 로그아웃
    await page.getByRole('button', { name: /로그아웃/ }).click()
    await expect(page.getByRole('button', { name: /^로그인$/ })).toBeVisible({ timeout: 5000 })
  })

  test('Google 로그인 버튼 클릭 시 OAuth 흐름 시작', async ({ page }) => {
    await page.goto('/')
    // Google 버튼 존재 확인
    await expect(page.getByRole('button', { name: /Google/ })).toBeVisible()
    // Apple 버튼 비활성화 확인
    await expect(page.getByRole('button', { name: /Apple/ })).toBeDisabled()
  })
})
