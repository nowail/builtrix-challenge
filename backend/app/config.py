import os
from pydantic import BaseModel


class Settings(BaseModel):
    database_url: str = os.getenv("DATABASE_URL", "postgresql+psycopg://postgres:postgres@localhost:5432/builtrix")
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:5173")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-secret")
    etl_load_on_startup: bool = os.getenv("ETL_LOAD_ON_STARTUP", "false").lower() == "true"


settings = Settings()
