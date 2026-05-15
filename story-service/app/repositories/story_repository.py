import json
from typing import List, Optional, Tuple

import redis

from app.core.config import settings
from app.models.story import Story

GEO_KEY = "stories:geo"
GLOBAL_TIMELINE_KEY = "stories:timeline"


def _story_key(story_id: str) -> str:
    return f"story:{story_id}"


def _user_timeline_key(user_id: str) -> str:
    return f"stories:user:{user_id}"


def _viewers_key(story_id: str) -> str:
    return f"story:{story_id}:viewers"


class StoryRepository:
    def __init__(self, client: redis.Redis):
        self.r = client
        self.ttl = settings.story_ttl_seconds

    def save(self, story: Story) -> None:
        pipe = self.r.pipeline()
        pipe.set(_story_key(story.id), json.dumps(story.to_dict()), ex=self.ttl)
        pipe.geoadd(GEO_KEY, (story.lng, story.lat, story.id))
        pipe.zadd(_user_timeline_key(story.author_id), {story.id: story.created_at})
        pipe.expire(_user_timeline_key(story.author_id), self.ttl)
        pipe.zadd(GLOBAL_TIMELINE_KEY, {story.id: story.created_at})
        pipe.execute()

    def get(self, story_id: str) -> Optional[Story]:
        raw = self.r.get(_story_key(story_id))
        if raw is None:
            return None
        return Story.from_dict(json.loads(raw))

    def delete(self, story: Story) -> None:
        pipe = self.r.pipeline()
        pipe.delete(_story_key(story.id))
        pipe.zrem(GEO_KEY, story.id)
        pipe.zrem(_user_timeline_key(story.author_id), story.id)
        pipe.zrem(GLOBAL_TIMELINE_KEY, story.id)
        pipe.delete(_viewers_key(story.id))
        pipe.execute()

    def search_nearby(self, lat: float, lng: float, radius_km: float) -> List[Story]:
        ids = self.r.geosearch(
            GEO_KEY,
            longitude=lng,
            latitude=lat,
            radius=radius_km,
            unit="km",
            sort="ASC",
        )

        stories: List[Story] = []
        stale: List[str] = []
        for sid in ids:
            raw = self.r.get(_story_key(sid))
            if raw is None:
                stale.append(sid)
                continue
            stories.append(Story.from_dict(json.loads(raw)))

        if stale:
            self.r.zrem(GEO_KEY, *stale)

        return stories

    def list_recent(self, skip: int, limit: int) -> Tuple[List[Story], bool]:
        ids = self.r.zrevrange(GLOBAL_TIMELINE_KEY, skip, skip + limit)
        stories: List[Story] = []
        stale: List[str] = []
        for sid in ids:
            raw = self.r.get(_story_key(sid))
            if raw is None:
                stale.append(sid)
            else:
                stories.append(Story.from_dict(json.loads(raw)))
        if stale:
            self.r.zrem(GLOBAL_TIMELINE_KEY, *stale)
        has_more = len(ids) > limit
        return stories[:limit], has_more

    def list_by_author(self, skip: int, limit: int) -> Tuple[List[Story], bool]:
        all_ids = self.r.zrevrange(GLOBAL_TIMELINE_KEY, 0, -1)
        seen_authors: set = set()
        author_stories: List[Story] = []
        stale: List[str] = []
        for sid in all_ids:
            raw = self.r.get(_story_key(sid))
            if raw is None:
                stale.append(sid)
                continue
            story = Story.from_dict(json.loads(raw))
            if story.author_id not in seen_authors:
                seen_authors.add(story.author_id)
                author_stories.append(story)
        if stale:
            self.r.zrem(GLOBAL_TIMELINE_KEY, *stale)
        paginated = author_stories[skip: skip + limit + 1]
        has_more = len(paginated) > limit
        return paginated[:limit], has_more

    def list_by_user(self, user_id: str) -> List[Story]:
        ids = self.r.zrevrange(_user_timeline_key(user_id), 0, -1)
        stories: List[Story] = []
        for sid in ids:
            raw = self.r.get(_story_key(sid))
            if raw:
                stories.append(Story.from_dict(json.loads(raw)))
        return stories

    def add_viewer(self, story_id: str, user_id: str) -> None:
        self.r.sadd(_viewers_key(story_id), user_id)
        self.r.expire(_viewers_key(story_id), self.ttl)

    def list_viewers(self, story_id: str) -> List[str]:
        return list(self.r.smembers(_viewers_key(story_id)))

    def count_viewers(self, story_id: str) -> int:
        return int(self.r.scard(_viewers_key(story_id)))

    def count_viewers_bulk(self, story_ids: List[str]) -> dict:
        if not story_ids:
            return {}
        pipe = self.r.pipeline()
        for sid in story_ids:
            pipe.scard(_viewers_key(sid))
        results = pipe.execute()
        return {sid: int(n) for sid, n in zip(story_ids, results)}
