import { type FormEvent, useCallback, useEffect, useState } from 'react'
import * as api from './api'
import { Board } from './components/Board'
import type { Task, TaskStatus } from './types'
import './App.css'

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadTasks = useCallback(async () => {
    setError(null)
    try {
      const data = await api.fetchTasks()
      setTasks(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    setSubmitting(true)
    setError(null)
    try {
      const created = await api.createTask(trimmed)
      setTasks((prev) => [...prev, created])
      setTitle('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleMove(id: number, status: TaskStatus) {
    setError(null)
    try {
      const updated = await api.updateTaskStatus(id, status)
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updated : task)),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task')
    }
  }

  async function handleDelete(id: number) {
    setError(null)
    try {
      await api.deleteTask(id)
      setTasks((prev) => prev.filter((task) => task.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task')
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Kanban Board</h1>
        <form className="add-task-form" onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            disabled={submitting}
          />
          <button type="submit" disabled={submitting || !title.trim()}>
            Add Task
          </button>
        </form>
      </header>

      {error && <p className="app-error">{error}</p>}
      {loading ? (
        <p className="app-status">Loading tasks…</p>
      ) : (
        <Board tasks={tasks} onMove={handleMove} onDelete={handleDelete} />
      )}
    </main>
  )
}

export default App
