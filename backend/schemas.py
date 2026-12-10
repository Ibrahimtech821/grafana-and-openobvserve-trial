from pydantic import BaseModel

class TaskCreateDTO(BaseModel):
    title: str
    priority: str = "normal"

class TaskResponseDTO(BaseModel):
    id: int
    title: str
    priority: str
    completed: bool

    class Config:
        from_attributes = True