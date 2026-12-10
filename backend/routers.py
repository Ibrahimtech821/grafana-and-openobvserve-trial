from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from databaseconfigure import get_db
from schemas import TaskCreateDTO, TaskResponseDTO
from services import TaskService

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])

def get_task_service(db: Session = Depends(get_db)) -> TaskService:
    return TaskService(db)

@router.get("", response_model=list[TaskResponseDTO])
def list_tasks(service: TaskService = Depends(get_task_service)):
    return service.get_all_tasks()

@router.post("", response_model=TaskResponseDTO)
def add_task(dto: TaskCreateDTO, service: TaskService = Depends(get_task_service)):
    return service.create_task(dto)

@router.patch("/{task_id}/toggle", response_model=TaskResponseDTO)
def toggle_task(task_id: int, service: TaskService = Depends(get_task_service)):
    return service.toggle_task(task_id)

@router.get("/slow")
def slow_test(service: TaskService = Depends(get_task_service)):
    return service.simulate_slow_job()

@router.get("/error")
def error_test(service: TaskService = Depends(get_task_service)):
    return service.simulate_error()