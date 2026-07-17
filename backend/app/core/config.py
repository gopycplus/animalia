from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "Animalia API"
    api_v1_prefix: str = "/api/v1"

    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/animalia"

    openai_api_key: str = ""
    openai_base_url: str = "https://router.bynara.id/v1"
    openai_model: str = "agnes-2.0-flash"

    auth_service_url: str = "http://auth:3001"

    cors_origins: str = "*"

    default_animal: str = "cat"

    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    return Settings()
