import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from databaseconfigure import engine
import models
from routers import router as task_router

logging.basicConfig(level=logging.INFO)
for uvicorn_logger in ("uvicorn.access", "uvicorn.error"):
    logging.getLogger(uvicorn_logger).propagate = True

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Layered Task API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(task_router)