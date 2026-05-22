import type { Task, TaskStatus } from '../types'
import './Board.css'

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'todo', label: 'To Do' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
]

const ALL_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done']

type BoardProps = {
  tasks: Task[]
  onMove: (id: number, status: TaskStatus) => void
  onDelete: (id: number) => void
}

export function Board({ tasks, onMove, onDelete }: BoardProps) {
  return (
    <div className="board">
      {COLUMNS.map(({ status, label }) => (
        <section key={status} className="board-column">
          <header className="board-column-header">
            <h2>{label}</h2>
            <span className="board-count">
              {tasks.filter((t) => t.status === status).length}
            </span>
          </header>
          <ul className="board-task-list">
            {tasks
              .filter((task) => task.status === status)
              .map((task) => (
                <li key={task.id} className="board-task-card">
                  <p className="board-task-title">{task.title}</p>
                  <div className="board-task-actions">
                    <label className="board-move-label">
                      Move
                      <select
                        value={task.status}
                        onChange={(e) =>
                          onMove(task.id, e.target.value as TaskStatus)
                        }
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {COLUMNS.find((c) => c.status === s)?.label ?? s}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="board-delete"
                      onClick={() => onDelete(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
