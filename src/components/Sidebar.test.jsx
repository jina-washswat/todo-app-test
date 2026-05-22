import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Sidebar from './Sidebar'

const mockSetActiveView = vi.fn()
const mockSetScreen = vi.fn()
const mockOnSignOut = vi.fn()

const defaultProps = {
  activeView: 'today',
  setActiveView: mockSetActiveView,
  activeScreen: 'main',
  setScreen: mockSetScreen,
  density: 'spacious',
  user: { email: 'test@example.com', id: 'user-1' },
  onSignOut: mockOnSignOut,
  todos: [],
}

describe('Sidebar', () => {
  it('로그아웃 버튼이 렌더된다', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByRole('button', { name: /로그아웃/ })).toBeInTheDocument()
  })

  it('로그아웃 버튼 클릭 시 onSignOut 호출', async () => {
    const user = userEvent.setup()
    render(<Sidebar {...defaultProps} />)
    await user.click(screen.getByRole('button', { name: /로그아웃/ }))
    expect(mockOnSignOut).toHaveBeenCalledOnce()
  })

  it('현재 로그인 사용자 이메일 표시', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText('test@example.com')).toBeInTheDocument()
  })

  it('todos가 있을 때 count 표시', () => {
    const todos = [
      { id: '1', done: false, due_date: new Date().toISOString(), due_label: '오늘 14:00' },
      { id: '2', done: true },
    ]
    render(<Sidebar {...defaultProps} todos={todos} />)
    // 완료 count = 1
    expect(screen.getAllByText('1').length).toBeGreaterThan(0)
  })
})
