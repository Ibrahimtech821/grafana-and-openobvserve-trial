import time
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import Task
from schemas import TaskCreateDTO
from repositories import TaskRepository

class TaskService:
    def __init__(self, db: Session):
        self.repo = TaskRepository(db)

    def get_all_tasks(self) -> list[Task]:
        return self.repo.find_all()

    def create_task(self, dto: TaskCreateDTO) -> Task:
        clean_title = dto.title.strip()

        # Business Rule 1: Block duplicate active tasks
        if self.repo.find_active_by_title(clean_title):
            raise HTTPException(status_code=400, detail="Active task already exists")

        # Business Rule 2: Auto-upgrade priority if title has "urgent"
        priority = "high" if "urgent" in clean_title.lower() else dto.priority

        new_task = Task(title=clean_title, priority=priority)
        return self.repo.save(new_task)

    def toggle_task(self, task_id: int) -> Task:
        task = self.repo.find_by_id(task_id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")

        task.completed = not task.completed
        return self.repo.save(task)

    def simulate_slow_job(self) -> dict:
        time.sleep(2)
        return {"status": "Finished slow operation in 2 seconds"}

    def simulate_error(self):
        raise HTTPException(status_code=500, detail="Simulated server crash")