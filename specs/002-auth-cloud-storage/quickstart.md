# Quickstart: 도담 인증 및 클라우드 저장소 개발 환경 설정

**Feature**: `002-auth-cloud-storage` | **Branch**: `002-auth-cloud-storage`

---

## 사전 준비

- Node.js 22+
- Supabase 계정 및 기존 프로젝트 (도담 앱용)
- Google Cloud Console 접근 권한 (Google OAuth 설정용)

---

## 1. 의존성 추가 설치

```bash
# 테스트 인프라 (constitution II 요구사항)
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom

# E2E 테스트
npm install -D @playwright/test
npx playwright install chromium
```

---

## 2. Supabase 데이터베이스 설정

1. **Supabase Dashboard → SQL Editor** 열기
2. `specs/002-auth-cloud-storage/contracts/supabase-schema.sql` 전체 내용 복사 후 실행
3. 실행 후 **Table Editor**에서 `todos`, `subtasks` 테이블이 생성되었는지 확인
4. **Authentication → Settings**에서 "Confirm email" 체크 해제 (교육 환경)

---

## 3. Google OAuth 설정

### 3-1. Google Cloud Console

1. [console.cloud.google.com](https://console.cloud.google.com) → 프로젝트 선택 (또는 신규 생성)
2. **API 및 서비스 → 사용자 인증 정보 → OAuth 2.0 클라이언트 ID 만들기**
3. 유형: **웹 애플리케이션**
4. 승인된 리다이렉트 URI 추가:
   ```
   https://[your-project-ref].supabase.co/auth/v1/callback
   ```
5. Client ID와 Client Secret 복사

### 3-2. Supabase Dashboard

1. **Authentication → Providers → Google** 활성화
2. Client ID, Client Secret 붙여넣기
3. 저장

---

## 4. 환경변수 설정

`.env` 파일 생성 (`.env.example` 참고):

```bash
# .env (git에 커밋 금지 — .gitignore 확인)
VITE_SUPABASE_URL=https://[project-ref].supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=[anon-key]
```

Supabase URL과 anon key 위치: **Supabase Dashboard → Project Settings → API**

---

## 5. E2E 테스트용 환경변수

`.env.test` 파일 생성 (절대 커밋 금지):

```bash
# .env.test — E2E 테스트 전용
VITE_SUPABASE_URL=https://[project-ref].supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=[anon-key]
SUPABASE_SERVICE_KEY=[service-role-key]  # Dashboard → API → service_role
```

---

## 6. Vite 테스트 설정 추가

`vite.config.js`에 test 블록 추가:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
  },
})
```

`tests/setup.js` 생성:

```js
import '@testing-library/jest-dom'
```

---

## 7. Vercel 배포 설정

### 7-1. vercel.json 생성 (SPA rewrite)

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### 7-2. Vercel Dashboard 환경변수 설정

**Project Settings → Environment Variables**에 추가:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

### 7-3. Supabase Auth URL 설정

배포 완료 후 **Supabase Dashboard → Authentication → URL Configuration**에서:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: `https://your-app.vercel.app/**`

---

## 8. 개발 서버 실행

```bash
npm run dev
# → http://localhost:5173
```

---

## 9. 테스트 실행

```bash
# 단위/통합 테스트
npm run test

# 감시 모드
npm run test -- --watch

# E2E 테스트 (앱이 실행 중이어야 함)
npx playwright test

# E2E + UI 모드
npx playwright test --ui
```

---

## 체크리스트

- [x] `todos`, `subtasks` 테이블 생성 완료
- [x] RLS 정책 적용 완료
- [ ] Supabase Auth 이메일 확인 비활성화 (수동: Dashboard → Authentication → Settings)
- [ ] Google OAuth 설정 완료 (선택, 수동: Google Cloud Console + Supabase Dashboard)
- [ ] `.env` 파일 설정 완료 (수동: `.env.example` 참고)
- [ ] `npm run dev` 정상 실행 확인 (`.env` 설정 후)
- [x] `npm run test` 테스트 인프라 동작 확인 (35/35 GREEN)
