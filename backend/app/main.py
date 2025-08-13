from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .db import Base, engine, SessionLocal
from .routers import auth_routes, buildings_routes, charts_routes, profile_routes
from .services.etl_loader import load_csvs
from app.routers import filters


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    import time
    from sqlalchemy.exc import OperationalError

    # Wait for database to be ready
    max_retries = 30
    for attempt in range(max_retries):
        try:
            Base.metadata.create_all(bind=engine)
            break
        except OperationalError as e:
            if attempt == max_retries - 1:
                raise e
            time.sleep(2)

    if settings.etl_load_on_startup:
        db = SessionLocal()
        try:
            load_csvs(db)
        finally:
            db.close()
    yield
    # Shutdown (if needed)


app = FastAPI(title="Builtrix Challenge API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_routes.router)
app.include_router(buildings_routes.router)
app.include_router(charts_routes.router)
app.include_router(profile_routes.router)
app.include_router(filters.router)


@app.get("/")
def root():
    return {"ok": True}
