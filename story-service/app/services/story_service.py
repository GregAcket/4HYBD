import time
import uuid
from typing import List, Optional, Set, Tuple

import httpx
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderServiceError

from app.core.config import settings
from app.core.exceptions import NotStoryAuthor, StoryNotFound
from app.models.story import Story
from app.repositories.story_repository import StoryRepository
from app.schemas.story import ContactStoryGroup, StoryCreate, StoryOut
from app.services.user_lookup import user_lookup


_geolocator = Nominatim(user_agent="story-service", timeout=3)


class StoryService:
    def __init__(self, repository: StoryRepository):
        self.repository = repository

    @staticmethod
    def _reverse_geocode(
        lat: Optional[float], lng: Optional[float]
    ) -> Optional[str]:
        if lat is None or lng is None:
            return None
        try:
            result = _geolocator.reverse((lat, lng), language="en", exactly_one=True)
            if result is None:
                return None
            addr = result.raw.get("address", {})
            city = (
                addr.get("city")
                or addr.get("town")
                or addr.get("village")
                or addr.get("municipality")
            )
            country = addr.get("country")
            if city and country:
                return f"{city}, {country}"
            return country or city
        except GeocoderServiceError:
            return None

    def _get_contact_ids(
        self, user_id: str, auth_token: Optional[str] = None
    ) -> Set[str]:
        url = settings.api_gateway_url.rstrip("/")
        headers = {"Authorization": auth_token} if auth_token else {}
        try:
            resp = httpx.get(
                f"{url}/api/contacts/",
                headers=headers,
                timeout=3,
            )
            if resp.status_code != 200:
                return set()
            contacts = resp.json()
            ids: Set[str] = set()
            for c in contacts:
                if c.get("status") == "Accepted":
                    uid = c.get("userId", "")
                    cid = c.get("contactId", "")
                    ids.add(cid if uid == user_id else uid)
            return ids
        except Exception:
            return set()

    def _broadcast_new_story(self, story: "Story", auth_token: Optional[str] = None) -> None:
        url = f"{settings.messaging_service_url.rstrip('/')}/internal/stories/broadcast"
        headers = {"Authorization": auth_token} if auth_token else {}
        try:
            httpx.post(url, json={"authorId": story.author_id, "authorPseudo": story.author_pseudo}, headers=headers, timeout=2)
        except Exception:
            pass

    def create(self, author_id: str, payload: StoryCreate, auth_token: Optional[str] = None) -> Story:
        now = int(time.time())
        story = Story(
            id=str(uuid.uuid4()),
            author_id=author_id,
            author_pseudo=payload.author_pseudo,
            media_url=payload.media_url,
            media_type=payload.media_type,
            caption=payload.caption,
            lat=payload.lat,
            lng=payload.lng,
            location=self._reverse_geocode(payload.lat, payload.lng),
            created_at=now,
            expires_at=now + settings.story_ttl_seconds,
        )
        self.repository.save(story)
        self._broadcast_new_story(story, auth_token)
        return story

    def get(self, story_id: str) -> Story:
        story = self.repository.get(story_id)
        if story is None:
            raise StoryNotFound()
        return story

    def delete(self, story_id: str, requesting_user: str) -> None:
        story = self.get(story_id)
        if story.author_id != requesting_user:
            raise NotStoryAuthor()
        self.repository.delete(story)

    def delete_all_by_user(self, user_id: str) -> int:
        stories = self.repository.list_by_user(user_id)
        for story in stories:
            self.repository.delete(story)
        return len(stories)

    def search_nearby(self, lat: float, lng: float, radius_km: float) -> List[Story]:
        return self.repository.search_nearby(lat, lng, radius_km)

    def list_by_user(self, user_id: str) -> List[Story]:
        return self.repository.list_by_user(user_id)

    def mark_viewed(self, story_id: str, viewer_id: str) -> None:
        self.get(story_id)
        self.repository.add_viewer(story_id, viewer_id)

    def list_viewers(self, story_id: str, requesting_user: str) -> List[str]:
        story = self.get(story_id)
        if story.author_id != requesting_user:
            raise NotStoryAuthor()
        return self.repository.list_viewers(story_id)

    def count_views(self, story_id: str) -> int:
        return self.repository.count_viewers(story_id)

    def count_views_bulk(self, story_ids: List[str]) -> dict:
        return self.repository.count_viewers_bulk(story_ids)

    def total_views_by_user(self, user_id: str) -> int:
        """Somme des vues de toutes les stories actives d'un utilisateur."""
        stories = self.repository.list_by_user(user_id)
        counts = self.repository.count_viewers_bulk([s.id for s in stories])
        return sum(counts.values())

    def get_feed(
        self, user_id: str, skip: int, limit: int, auth_token: Optional[str] = None
    ) -> Tuple[List[Story], bool]:
        """Flat list of contact stories sorted by date desc (current user excluded)."""
        contact_ids = self._get_contact_ids(user_id, auth_token)
        all_stories: List[Story] = []
        for cid in contact_ids:
            all_stories.extend(self.repository.list_by_user(cid))
        all_stories.sort(key=lambda s: s.created_at, reverse=True)
        page = all_stories[skip : skip + limit + 1]
        has_more = len(page) > limit
        return page[:limit], has_more

    def get_contact_feed(
        self, user_id: str, skip: int, limit: int, auth_token: Optional[str] = None
    ) -> Tuple[List[ContactStoryGroup], bool]:
        """One entry per contact who has active stories, sorted by most recent story."""
        contact_ids = self._get_contact_ids(user_id, auth_token)
        groups: List[ContactStoryGroup] = []
        all_ids: List[str] = []
        contact_stories: List[Tuple[str, List[Story]]] = []
        for cid in contact_ids:
            stories = sorted(
                self.repository.list_by_user(cid),
                key=lambda s: s.created_at,
                reverse=True,
            )
            if stories:
                contact_stories.append((cid, stories))
                all_ids.extend(s.id for s in stories)

        counts = self.repository.count_viewers_bulk(all_ids)

        author_ids = [cid for cid, _ in contact_stories]
        profiles = user_lookup.get_many(author_ids, auth_token)

        for cid, stories in contact_stories:
            profile = profiles.get(cid) or {}
            avatar_url = profile.get("avatar_url")
            pseudo = profile.get("pseudo") or stories[0].author_pseudo
            stories_out: List[StoryOut] = []
            for s in stories:
                s_out = self._story_to_out(s, counts.get(s.id, 0))
                s_out.author_avatar_url = avatar_url
                if pseudo:
                    s_out.author_pseudo = pseudo
                stories_out.append(s_out)

            groups.append(
                ContactStoryGroup(
                    author_id=cid,
                    author_pseudo=pseudo,
                    author_avatar_url=avatar_url,
                    stories=stories_out,
                )
            )
        groups.sort(key=lambda g: g.stories[0].created_at, reverse=True)
        page = groups[skip : skip + limit + 1]
        has_more = len(page) > limit
        return page[:limit], has_more

    @staticmethod
    def _story_to_out(story: Story, view_count: int = 0) -> StoryOut:
        # author_avatar_url n'est plus stocké — hydraté par l'appelant via user_lookup.
        return StoryOut(**story.to_dict(), view_count=view_count)

    @staticmethod
    def hydrate_avatars(
        stories: List[StoryOut], auth_token: Optional[str] = None
    ) -> List[StoryOut]:
        """Remplit `author_avatar_url` sur une liste de StoryOut en interrogeant UserService."""
        profiles = user_lookup.get_many((s.author_id for s in stories), auth_token)
        for s in stories:
            profile = profiles.get(s.author_id)
            if profile is not None:
                s.author_avatar_url = profile.get("avatar_url")
                # Le pseudo peut aussi avoir évolué — on rafraîchit s'il est connu côté UserService.
                if profile.get("pseudo"):
                    s.author_pseudo = profile["pseudo"]
        return stories
