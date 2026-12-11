import logging
import time
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import Task
from schemas import TaskCreateDTO
from repositories import TaskRepository

logger = logging.getLogger(__name__)

class TaskService:
    def __init__(self, db: Session):
        self.repo = TaskRepository(db)

    def get_all_tasks(self) -> list[Task]:
        logger.info("Fetching all tasks")
        return self.repo.find_all()

    def create_task(self, dto: TaskCreateDTO) -> Task:
        clean_title = dto.title.strip()

        # Business Rule 1: Block duplicate active tasks
        if self.repo.find_active_by_title(clean_title):
            logger.warning("Duplicate active task rejected: %s", clean_title)
            raise HTTPException(status_code=400, detail="Active task already exists")

        # Business Rule 2: Auto-upgrade priority if title has "urgent"
        priority = "high" if "urgent" in clean_title.lower() else dto.priority

        new_task = Task(title=clean_title, priority=priority)
        saved = self.repo.save(new_task)
        logger.info("Created task id=%s title=%s priority=%s", saved.id, saved.title, saved.priority)
        return saved

    def toggle_task(self, task_id: int) -> Task:
        task = self.repo.find_by_id(task_id)
        if not task:
            logger.warning("Task not found for toggle: id=%s", task_id)
            raise HTTPException(status_code=404, detail="Task not found")

        task.completed = not task.completed
        saved = self.repo.save(task)
        logger.info("Toggled task id=%s completed=%s", saved.id, saved.completed)
        return saved

    def simulate_slow_job(self) -> dict:
        logger.info("Starting slow job simulation")
        time.sleep(2)
        logger.info("Finished slow job simulation")
        return {"status": "Finished slow operation in 2 seconds"}

    def simulate_error(self):
        logger.error("Simulated 500 error triggered")
        raise HTTPException(status_code=500, detail="Simulated server crash")