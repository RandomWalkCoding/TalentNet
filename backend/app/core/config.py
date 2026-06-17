from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TalentNet API"
    app_version: str = "0.1.0"
    database_url: str = "sqlite:///./talentnet.db"
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"]
    )
    llm_provider: str = "local"
    llm_model: str = "local-structured-v1"
    llm_api_key: str | None = None
    llm_base_url: str = "https://api.openai.com/v1"
    llm_timeout_seconds: float = 20

    model_config = SettingsConfigDict(env_file=".env", env_prefix="TALENTNET_")


settings = Settings()
