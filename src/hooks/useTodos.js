import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../utils/supabase/client'

export function useTodos(userId) {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchTodos = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('todos')
      .select('*, subtasks(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setTodos(data)
    }
    setLoading(false)
  }, [userId])

  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTodos([])
      setLoading(false)
      return
    }
    fetchTodos()
  }, [userId, fetchTodos])

  async function createTodo(payload) {
    const { data, error } = await supabase
      .from('todos')
      .insert({ ...payload, user_id: userId })
      .select('*, subtasks(*)')
      .single()

    if (!error && data) {
      setTodos((prev) => [data, ...prev])
    }
    return { data, error }
  }

  async function updateTodo(id, changes) {
    const { data, error } = await supabase
      .from('todos')
      .update(changes)
      .eq('id', id)
      .select('*, subtasks(*)')
      .single()

    if (!error && data) {
      setTodos((prev) => prev.map((t) => (t.id === id ? data : t)))
    }
    return { data, error }
  }

  async function deleteTodo(id) {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id)

    if (!error) {
      setTodos((prev) => prev.filter((t) => t.id !== id))
    }
    return { error }
  }

  async function toggleDone(id, done) {
    return updateTodo(id, { done, updated_at: new Date().toISOString() })
  }

  return {
    todos,
    setTodos,
    loading,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleDone,
    refetch: fetchTodos,
  }
}
