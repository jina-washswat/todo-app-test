import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ScreenLogin from './ScreenLogin'

// useAuth 목
vi.mock('../../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

import { useAuth } from '../../hooks/useAuth'

const mockSignIn = vi.fn()
const mockSignUp = vi.fn()
const mockSignInWithGoogle = vi.fn()
const mockOnSignIn = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  useAuth.mockReturnValue({
    session: null,
    loading: false,
    signIn: mockSignIn,
    signUp: mockSignUp,
    signInWithGoogle: mockSignInWithGoogle,
    signOut: vi.fn(),
  })
})

// ── 로그인 폼 테스트 ──────────────────────────────────────────

describe('로그인 폼', () => {
  it('기본적으로 로그인 폼이 렌더된다', () => {
    render(<ScreenLogin onSignIn={mockOnSignIn} />)
    expect(screen.getByRole('button', { name: /로그인/ })).toBeInTheDocument()
  })

  it('이메일, 비밀번호 입력 필드가 있다', () => {
    render(<ScreenLogin onSignIn={mockOnSignIn} />)
    expect(screen.getByLabelText(/이메일/)).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호/)).toBeInTheDocument()
  })

  it('로그인 버튼 클릭 시 signIn 호출', async () => {
    mockSignIn.mockResolvedValue({ error: null })
    const user = userEvent.setup()

    render(<ScreenLogin onSignIn={mockOnSignIn} />)

    await user.clear(screen.getByLabelText(/이메일/))
    await user.type(screen.getByLabelText(/이메일/), 'test@example.com')
    await user.clear(screen.getByLabelText(/비밀번호/))
    await user.type(screen.getByLabelText(/비밀번호/), 'password123')
    await user.click(screen.getByRole('button', { name: /로그인/ }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123')
    })
  })

  it('로그인 성공 시 onSignIn 콜백 호출', async () => {
    mockSignIn.mockResolvedValue({ error: null })
    const user = userEvent.setup()

    render(<ScreenLogin onSignIn={mockOnSignIn} />)
    await user.clear(screen.getByLabelText(/이메일/))
    await user.type(screen.getByLabelText(/이메일/), 'test@example.com')
    await user.clear(screen.getByLabelText(/비밀번호/))
    await user.type(screen.getByLabelText(/비밀번호/), 'password123')
    await user.click(screen.getByRole('button', { name: /로그인/ }))

    await waitFor(() => expect(mockOnSignIn).toHaveBeenCalled())
  })

  it('잘못된 자격증명 시 오류 메시지 표시', async () => {
    mockSignIn.mockResolvedValue({ error: '이메일 또는 비밀번호가 올바르지 않습니다' })
    const user = userEvent.setup()

    render(<ScreenLogin onSignIn={mockOnSignIn} />)
    await user.clear(screen.getByLabelText(/이메일/))
    await user.type(screen.getByLabelText(/이메일/), 'test@example.com')
    await user.clear(screen.getByLabelText(/비밀번호/))
    await user.type(screen.getByLabelText(/비밀번호/), 'wrongpass')
    await user.click(screen.getByRole('button', { name: /로그인/ }))

    await waitFor(() => {
      expect(screen.getByText(/이메일 또는 비밀번호가 올바르지 않습니다/)).toBeInTheDocument()
    })
  })

  it('로딩 중 버튼 비활성화', async () => {
    // signIn이 resolve하지 않도록 pending 상태 유지
    mockSignIn.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup()

    render(<ScreenLogin onSignIn={mockOnSignIn} />)
    await user.clear(screen.getByLabelText(/이메일/))
    await user.type(screen.getByLabelText(/이메일/), 'test@example.com')
    await user.clear(screen.getByLabelText(/비밀번호/))
    await user.type(screen.getByLabelText(/비밀번호/), 'password123')
    await user.click(screen.getByRole('button', { name: /로그인/ }))

    expect(screen.getByRole('button', { name: /들어가는 중/ })).toBeDisabled()
  })
})

// ── 회원가입 폼 테스트 ──────────────────────────────────────────

describe('회원가입 폼', () => {
  it('"가입하기" 링크 클릭 시 회원가입 폼 렌더', async () => {
    const user = userEvent.setup()
    render(<ScreenLogin onSignIn={mockOnSignIn} />)

    await user.click(screen.getByRole('button', { name: /가입하기/ }))
    expect(screen.getByRole('button', { name: /계정 만들기/ })).toBeInTheDocument()
  })

  it('비밀번호 8자 미만 시 오류 메시지', async () => {
    const user = userEvent.setup()
    render(<ScreenLogin onSignIn={mockOnSignIn} />)

    await user.click(screen.getByRole('button', { name: /가입하기/ }))
    await user.type(screen.getByLabelText(/이메일/), 'test@example.com')
    await user.type(screen.getByLabelText(/^비밀번호$/), 'short')
    await user.click(screen.getByRole('button', { name: /계정 만들기/ }))

    expect(screen.getByText(/8자 이상/)).toBeInTheDocument()
  })

  it('비밀번호 확인 불일치 시 오류 메시지', async () => {
    const user = userEvent.setup()
    render(<ScreenLogin onSignIn={mockOnSignIn} />)

    await user.click(screen.getByRole('button', { name: /가입하기/ }))
    await user.type(screen.getByLabelText(/이메일/), 'test@example.com')
    await user.type(screen.getByLabelText(/^비밀번호$/), 'password123')
    await user.type(screen.getByLabelText(/비밀번호 확인/), 'different123')
    await user.click(screen.getByRole('button', { name: /계정 만들기/ }))

    expect(screen.getByText(/비밀번호가 일치하지 않습니다/)).toBeInTheDocument()
  })

  it('유효한 정보로 회원가입 시 signUp 호출', async () => {
    mockSignUp.mockResolvedValue({ error: null })
    const user = userEvent.setup()
    render(<ScreenLogin onSignIn={mockOnSignIn} />)

    await user.click(screen.getByRole('button', { name: /가입하기/ }))
    await user.type(screen.getByLabelText(/이메일/), 'new@example.com')
    await user.type(screen.getByLabelText(/^비밀번호$/), 'password123')
    await user.type(screen.getByLabelText(/비밀번호 확인/), 'password123')
    await user.click(screen.getByRole('button', { name: /계정 만들기/ }))

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith('new@example.com', 'password123')
    })
  })

  it('중복 이메일 오류 메시지 표시', async () => {
    mockSignUp.mockResolvedValue({ error: '이미 사용 중인 이메일입니다' })
    const user = userEvent.setup()
    render(<ScreenLogin onSignIn={mockOnSignIn} />)

    await user.click(screen.getByRole('button', { name: /가입하기/ }))
    await user.type(screen.getByLabelText(/이메일/), 'existing@example.com')
    await user.type(screen.getByLabelText(/^비밀번호$/), 'password123')
    await user.type(screen.getByLabelText(/비밀번호 확인/), 'password123')
    await user.click(screen.getByRole('button', { name: /계정 만들기/ }))

    await waitFor(() => {
      expect(screen.getByText(/이미 사용 중인 이메일입니다/)).toBeInTheDocument()
    })
  })
})

// ── Google 버튼 테스트 ──────────────────────────────────────────

describe('Google 로그인 버튼', () => {
  it('Google 버튼 클릭 시 signInWithGoogle 호출', async () => {
    mockSignInWithGoogle.mockResolvedValue({ error: null })
    const user = userEvent.setup()
    render(<ScreenLogin onSignIn={mockOnSignIn} />)

    await user.click(screen.getByRole('button', { name: /Google/ }))
    expect(mockSignInWithGoogle).toHaveBeenCalled()
  })

  it('Apple 버튼은 disabled 상태', () => {
    render(<ScreenLogin onSignIn={mockOnSignIn} />)
    expect(screen.getByRole('button', { name: /Apple/ })).toBeDisabled()
  })
})
