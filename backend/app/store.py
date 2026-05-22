import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from app.schemas import Task, TaskCreate, TaskUpdate

DB_PATH = Path(__file__).resolve().parent.parent / "tasks.db"


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


def _row_to_task(row: sqlite3.Row) -> Task:
    return Task(
        id=row["id"],
        title=row["title"],
        status=row["status"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


def list_tasks() -> list[Task]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT id, title, status, created_at FROM tasks ORDER BY id"
        ).fetchall()
    return [_row_to_task(row) for row in rows]


def create_task(payload: TaskCreate) -> Task:
    created_at = datetime.now(timezone.utc).isoformat()
    with _connect() as conn:
        cursor = conn.execute(
            "INSERT INTO tasks (title, status, created_at) VALUES (?, ?, ?)",
            (payload.title, payload.status, created_at),
        )
        task_id = cursor.lastrowid
        row = conn.execute(
            "SELECT id, title, status, created_at FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()
    return _row_to_task(row)


def update_task(task_id: int, payload: TaskUpdate) -> Task | None:
    fields = payload.model_dump(exclude_unset=True)
    if not fields:
        return get_task(task_id)

    assignments = ", ".join(f"{key} = ?" for key in fields)
    values = list(fields.values()) + [task_id]

    with _connect() as conn:
        cursor = conn.execute(
            f"UPDATE tasks SET {assignments} WHERE id = ?",
            values,
        )
        if cursor.rowcount == 0:
            return None
        row = conn.execute(
            "SELECT id, title, status, created_at FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()
    return _row_to_task(row)


def get_task(task_id: int) -> Task | None:
    with _connect() as conn:
        row = conn.execute(
            "SELECT id, title, status, created_at FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()
    if row is None:
        return None
    return _row_to_task(row)


def delete_task(task_id: int) -> bool:
    with _connect() as conn:
        cursor = conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    return cursor.rowcount > 0
