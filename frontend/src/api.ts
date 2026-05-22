import type { Task, TaskStatus } from './types'

const API = '/api'

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.text()
    throw new Error(body || response.statusText)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return response.json() as Promise<T>
}

export function fetchTasks(): Promise<Task[]> {
  return fetch(`${API}/tasks`).then((r) => parseJson<Task[]>(r))
}

export function createTask(title: string): Promise<Task> {
  return fetch(`${API}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, status: 'todo' }),
  }).then((r) => parseJson<Task>(r))
}

export function updateTaskStatus(id: number, status: TaskStatus): Promise<Task> {
  return fetch(`${API}/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  }).then((r) => parseJson<Task>(r))
}

export function deleteTask(id: number): Promise<void> {
  return fetch(`${API}/tasks/${id}`, { method: 'DELETE' }).then((r) =>
    parseJson<void>(r),
  )
}
