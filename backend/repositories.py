from sqlalchemy.orm import Session
from models import Task

class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def find_all(self) -> list[Task]:
        return self.db.query(Task).order_by(Task.id.desc()).all()

    def find_by_id(self, task_id: int) -> Task | None:
        return self.db.query(Task).filter(Task.id == task_id).first()

    def find_active_by_title(self, title: str) -> Task | None:
        return (
            self.db.query(Task)
            .filter(Task.title == title, Task.completed == False)
            .first()
        )

    def save(self, task: Task) -> Task:
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task