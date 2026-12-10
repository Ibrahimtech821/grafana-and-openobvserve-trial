from sqlalchemy import Column, Integer, String, Boolean
from databaseconfigure import Base

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    priority = Column(String, default="normal")
    completed = Column(Boolean, default=False)