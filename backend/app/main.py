import time
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect
from .database import engine, Base
from .routers import products, customers, orders

app = FastAPI(title="Inventory & Order Management System")

import os

origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def wait_for_db():
    for _ in range(30):
        try:
            inspector = inspect(engine)
            if inspector.get_table_names() is not None:
                return True
        except Exception:
            pass
        time.sleep(1)
    return False


@app.on_event("startup")
def on_startup():
    wait_for_db()
    Base.metadata.create_all(bind=engine)


app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


@app.get("/")
def root():
    return {"message": "Inventory & Order Management System API"}


@app.get("/health")
def health():
    return {"status": "ok"}
