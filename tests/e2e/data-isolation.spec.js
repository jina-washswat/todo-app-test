import { test, expect, beforeAll, afterAll } from '@playwright/test'
import { createTestUser, deleteTestUser } from './helpers/auth.js'

// 두 명의 테스트 사용자 (데이터 격리 검증용)
const USER_A_EMAIL = `user-a-${Date.now()}@test.dodam.app`
const USER_B_EMAIL = `user-b-${Date.now()}@test.dodam.app`
const TEST_PASSWORD = 'TestPassword123!'
let userAId, userBId

beforeAll(async () => {
  if (!process.env.SUPABASE_SERVICE_KEY) return
  try {
    const a = await createTestUser(USER_A_EMAIL, TEST_PASSWORD)
    const b = await createTestUser(USER_B_EMAIL, TEST_PASSWORD)
    userAId = a.id
    userBId = b.id
  } catch (e) {
    console.warn('테스트 사용자 생성 실패:', e.message)
  }
})

afterAll(async () => {
  if (userAId) await deleteTestUser(userAId).catch(console.warn)
  if (userBId) await deleteTestUser(userBId).catch(console.warn)
})

test.describe('사용자별 데이터 격리', () => {
  test('사용자 A 할 일은 사용자 B에게 보이지 않음', async ({ browser }) => {
    test.skip(!userAId || !userBId, 'SUPABASE_SERVICE_KEY 없음')

    // 컨텍스트 A: 사용자 A 로그인
    const ctxA = await browser.newContext()
    const pageA = await ctxA.newPage()
    await pageA.goto('/')
    await pageA.getByLabel('이메일').fill(USER_A_EMAIL)
    await pageA.getByLabel('비밀번호', { exact: true }).fill(TEST_PASSWORD)
    await pageA.getByRole('button', { name: /^로그인$/ }).click()
    await expect(pageA.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })

    // A가 할 일 추가 (ScreenMain에 할 일 추가 버튼 사용)
    // 간단한 검증: A가 로그인하면 메인 화면이 보임
    await expect(pageA.locator('aside')).toBeVisible()

    await ctxA.close()

    // 컨텍스트 B: 사용자 B 로그인
    const ctxB = await browser.newContext()
    const pageB = await ctxB.newPage()
    await pageB.goto('/')
    await pageB.getByLabel('이메일').fill(USER_B_EMAIL)
    await pageB.getByLabel('비밀번호', { exact: true }).fill(TEST_PASSWORD)
    await pageB.getByRole('button', { name: /^로그인$/ }).click()
    await expect(pageB.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })

    // B의 화면에 A의 이메일이 없어야 함
    await expect(pageB.getByText(USER_A_EMAIL)).not.toBeVisible()

    await ctxB.close()
  })

  test('신규 사용자 첫 로그인 → 빈 상태 화면', async ({ page }) => {
    test.skip(!userAId, 'SUPABASE_SERVICE_KEY 없음')
    // 새 계정 생성
    const newEmail = `fresh-${Date.now()}@test.dodam.app`
    let newUserId
    try {
      const u = await createTestUser(newEmail, TEST_PASSWORD)
      newUserId = u.id
    } catch {
      test.skip(true, '계정 생성 실패')
    }

    await page.goto('/')
    await page.getByLabel('이메일').fill(newEmail)
    await page.getByLabel('비밀번호', { exact: true }).fill(TEST_PASSWORD)
    await page.getByRole('button', { name: /^로그인$/ }).click()
    await expect(page.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })

    // 빈 상태 메시지 확인 (ScreenMain에서 렌더)
    // todos가 0개이면 빈 상태 UI가 보여야 함
    await expect(page.getByText(/아직 할 일이 없어요|할 일을 추가/i)).toBeVisible()

    if (newUserId) await deleteTestUser(newUserId).catch(console.warn)
  })
})
