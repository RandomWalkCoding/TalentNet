from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TalentNet API"
    app_version: str = "0.1.0"
    database_url: str = "sqlite:///./talentnet.db"
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"]
    )

    model_config = SettingsConfigDict(env_file=".env", env_prefix="TALENTNET_")


settings = Settings()
