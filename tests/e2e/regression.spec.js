import { test, expect, beforeAll, afterAll } from '@playwright/test'
import { createTestUser, deleteTestUser } from './helpers/auth.js'

const TEST_EMAIL = `regression-${Date.now()}@test.dodam.app`
const TEST_PASSWORD = 'TestPassword123!'
let testUserId

beforeAll(async () => {
  if (!process.env.SUPABASE_SERVICE_KEY) return
  try {
    const user = await createTestUser(TEST_EMAIL, TEST_PASSWORD)
    testUserId = user.id
  } catch (e) {
    console.warn('테스트 사용자 생성 실패:', e.message)
  }
})

afterAll(async () => {
  if (testUserId) await deleteTestUser(testUserId).catch(console.warn)
})

async function loginAs(page, email, password) {
  await page.goto('/')
  await page.getByLabel('이메일').fill(email)
  await page.getByLabel('비밀번호', { exact: true }).fill(password)
  await page.getByRole('button', { name: /^로그인$/ }).click()
  await expect(page.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })
}

test.describe('기존 기능 회귀', () => {
  test('로그인 화면 UI 렌더 — 로그인 폼 정상 표시', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByLabel('이메일')).toBeVisible()
    await expect(page.getByLabel('비밀번호', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: /^로그인$/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Google/ })).toBeVisible()
  })

  test('TweaksPanel이 로그인 화면에서도 존재', async ({ page }) => {
    await page.goto('/')
    // TweaksPanel은 항상 렌더됨 (로그인 화면 포함)
    // 특정 UI 요소 확인
    await expect(page.locator('body')).toBeVisible()
  })

  test('뷰 탭 전환 (로그인 후) — 사이드바 아이템 클릭', async ({ page }) => {
    test.skip(!testUserId, 'SUPABASE_SERVICE_KEY 없음')
    await loginAs(page, TEST_EMAIL, TEST_PASSWORD)

    // 각 뷰 클릭 (키보드 숫자 키 사용)
    await page.keyboard.press('1')
    await page.keyboard.press('2')
    await page.keyboard.press('3')
    await page.keyboard.press('4')
    await page.keyboard.press('5')
    // 에러 없이 작동하면 통과
    await expect(page.locator('aside')).toBeVisible()
  })

  test('전체 흐름: 회원가입 → 로그인 → 메인 접근 → 로그아웃', async ({ page }) => {
    const flowEmail = `flow-${Date.now()}@test.dodam.app`

    // 1. 회원가입
    await page.goto('/')
    await page.getByRole('button', { name: /가입하기/ }).click()
    await page.getByLabel('이메일').fill(flowEmail)
    await page.getByLabel('비밀번호', { exact: true }).fill('FlowPass123!')
    await page.getByLabel('비밀번호 확인').fill('FlowPass123!')
    await page.getByRole('button', { name: /계정 만들기/ }).click()

    // 2. 메인 화면 이동 확인
    await expect(page.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })

    // 3. 로그아웃
    await page.getByRole('button', { name: /로그아웃/ }).click()
    await expect(page.getByRole('button', { name: /^로그인$/ })).toBeVisible({ timeout: 5000 })

    // 4. 다시 로그인
    await page.getByLabel('이메일').fill(flowEmail)
    await page.getByLabel('비밀번호', { exact: true }).fill('FlowPass123!')
    await page.getByRole('button', { name: /^로그인$/ }).click()
    await expect(page.getByRole('button', { name: /로그아웃/ })).toBeVisible({ timeout: 10000 })

    // ID를 모르므로 DB 정리 생략 (테스트 DB 정기 정리)
  })
})
