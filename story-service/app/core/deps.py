from typing import Optional

from fastapi import Header, HTTPException

from app.core.redis_client import redis_client
from app.repositories.story_repository import StoryRepository
from app.services.story_service import StoryService


def get_current_user(x_user_id: Optional[str] = Header(None)) -> str:
    if not x_user_id:
        raise HTTPException(status_code=401, detail="missing X-User-Id")
    return x_user_id


def get_auth_token(authorization: Optional[str] = Header(None)) -> Optional[str]:
    return authorization


def get_story_service() -> StoryService:
    repository = StoryRepository(redis_client)
    return StoryService(repository)
