import os


class Settings:
    redis_url: str = os.getenv("REDIS_URL", "redis://localhost:6379")
    story_ttl_seconds: int = int(os.getenv("STORY_TTL_SECONDS", 24 * 60 * 60))
    default_radius_km: float = float(os.getenv("DEFAULT_RADIUS_KM", 5))
    messaging_service_url: str = os.getenv("MESSAGING_SERVICE_URL", "http://messaging-service:8080").strip()
    user_service_url: str = os.getenv("USER_SERVICE_URL", "http://user-service:8080").strip()
    user_lookup_ttl_seconds: int = int(os.getenv("USER_LOOKUP_TTL_SECONDS", 30))


settings = Settings()
