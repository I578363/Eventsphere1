from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "EventSphere"
    VERSION: str = "2.0.0"
    DEBUG: bool = False

    DATABASE_URL: str = "postgresql://esphere:esphere_pass@localhost:5432/eventsphere"
    SECRET_KEY: str = "changeme-use-strong-secret-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    AI_SERVICE_URL: str = "http://localhost:8001"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2"
    SERPAPI_KEY: str = ""

    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173", "http://localhost:3001"]
    CORS_ALLOW_ALL: bool = False

    class Config:
        env_file = ".env"


settings = Settings()
