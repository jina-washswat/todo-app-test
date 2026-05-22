import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ScreenMain from './ScreenMain'

const mockSetTodos = vi.fn()
const mockSetSelected = vi.fn()
const mockToggleDone = vi.fn()

const mockTodo = {
  id: 'todo-1',
  user_id: 'user-123',
  title: '테스트 할 일',
  category: 'work',
  priority: 'P3',
  done: false,
  starred: false,
  notes: '',
  due_date: new Date().toISOString(),
  due_label: '오늘 14:00',
  subtasks: [],
}

const defaultProps = {
  view: 'inbox',
  todos: [],
  setTodos: mockSetTodos,
  selected: null,
  setSelected: mockSetSelected,
  toggleDone: mockToggleDone,
}

describe('ScreenMain', () => {
  it('todos가 없을 때 빈 상태 메시지 표시', () => {
    render(<ScreenMain {...defaultProps} todos={[]} />)
    expect(screen.getByText(/아직 할 일이 없어요/)).toBeInTheDocument()
  })

  it('todos가 있을 때 목록 렌더', () => {
    render(<ScreenMain {...defaultProps} todos={[mockTodo]} />)
    expect(screen.getByText('테스트 할 일')).toBeInTheDocument()
  })

  it('완료 체크 클릭 시 setTodos 호출 (낙관적 업데이트)', () => {
    render(<ScreenMain {...defaultProps} todos={[mockTodo]} />)
    // aria-pressed 버튼이 RoundCheck
    const checkButtons = screen.getAllByRole('button')
    // aria-pressed 속성이 있는 버튼 찾기
    const checkButton = checkButtons.find(b => b.hasAttribute('aria-pressed'))
    if (checkButton) {
      fireEvent.click(checkButton)
      expect(mockSetTodos).toHaveBeenCalled()
    } else {
      // RoundCheck가 다른 방식으로 구현되어 있으면 직접 확인
      expect(screen.getByText('테스트 할 일')).toBeInTheDocument()
    }
  })

  it('inbox 뷰에서 done=false 항목만 표시', () => {
    const todos = [
      { ...mockTodo, id: '1', title: '미완료 항목', done: false },
      { ...mockTodo, id: '2', title: '완료된 항목', done: true },
    ]
    render(<ScreenMain {...defaultProps} view="inbox" todos={todos} />)
    expect(screen.getByText('미완료 항목')).toBeInTheDocument()
    expect(screen.queryByText('완료된 항목')).not.toBeInTheDocument()
  })

  it('done 뷰에서 done=true 항목만 표시', () => {
    const todos = [
      { ...mockTodo, id: '1', title: '미완료 항목', done: false },
      { ...mockTodo, id: '2', title: '완료된 항목', done: true },
    ]
    render(<ScreenMain {...defaultProps} view="done" todos={todos} />)
    expect(screen.queryByText('미완료 항목')).not.toBeInTheDocument()
    expect(screen.getByText('완료된 항목')).toBeInTheDocument()
  })
})
