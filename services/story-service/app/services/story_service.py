import time
import uuid
from typing import List

from app.core.config import settings
from app.core.exceptions import NotStoryAuthor, StoryNotFound
from app.models.story import Story
from app.repositories.story_repository import StoryRepository
from app.schemas.story import StoryCreate


class StoryService:
    """Business logic. Knows nothing about HTTP or Redis."""

    def __init__(self, repository: StoryRepository):
        self.repository = repository

    def create(self, author_id: str, payload: StoryCreate) -> Story:
        now = int(time.time())
        story = Story(
            id=str(uuid.uuid4()),
            author_id=author_id,
            media_url=payload.media_url,
            media_type=payload.media_type,
            caption=payload.caption,
            lat=payload.lat,
            lng=payload.lng,
            created_at=now,
            expires_at=now + settings.story_ttl_seconds,
        )
        self.repository.save(story)
        return story

    def get(self, story_id: str) -> Story:
        story = self.repository.get(story_id)
        if story is None:
            raise StoryNotFound(story_id)
        return story

    def delete(self, story_id: str, requesting_user: str) -> None:
        story = self.get(story_id)
        if story.author_id != requesting_user:
            raise NotStoryAuthor()
        self.repository.delete(story)

    def search_nearby(self, lat: float, lng: float, radius_km: float) -> List[Story]:
        return self.repository.search_nearby(lat, lng, radius_km)

    def list_by_user(self, user_id: str) -> List[Story]:
        return self.repository.list_by_user(user_id)

    def mark_viewed(self, story_id: str, viewer_id: str) -> None:
        # ensure story exists (and is not expired) before recording the view
        self.get(story_id)
        self.repository.add_viewer(story_id, viewer_id)

    def list_viewers(self, story_id: str, requesting_user: str) -> List[str]:
        story = self.get(story_id)
        if story.author_id != requesting_user:
            raise NotStoryAuthor()
        return self.repository.list_viewers(story_id)
