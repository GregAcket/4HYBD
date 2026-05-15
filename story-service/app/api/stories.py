from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import get_current_user, get_story_service
from app.core.exceptions import NotStoryAuthor, StoryNotFound
from app.schemas.story import (
    ContactFeedPage,
    FeedPage,
    StoryCreate,
    StoryList,
    StoryOut,
    ViewerList,
)
from app.services.story_service import StoryService

router = APIRouter(prefix="/api/stories", tags=["stories"])


def _to_out(story, view_count: int = 0) -> StoryOut:
    return StoryOut(**story.to_dict(), view_count=view_count)


def _to_out_many(stories, service: "StoryService") -> list[StoryOut]:
    counts = service.count_views_bulk([s.id for s in stories])
    return [_to_out(s, counts.get(s.id, 0)) for s in stories]


# ------------------------------------------------------------------ #
#  Feeds (définis avant /{story_id} pour éviter les conflits de route)
# ------------------------------------------------------------------ #

@router.get("/feed", response_model=FeedPage)
def get_feed(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=50),
    user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    stories, has_more = service.get_feed(user_id, skip, limit)
    return FeedPage(
        stories=_to_out_many(stories, service),
        next_skip=skip + limit if has_more else None,
    )


@router.get("/feed/contacts", response_model=ContactFeedPage)
def get_contact_feed(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=50),
    user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    groups, has_more = service.get_contact_feed(user_id, skip, limit)
    return ContactFeedPage(
        authors=groups,
        next_skip=skip + limit if has_more else None,
    )


# ------------------------------------------------------------------ #
#  CRUD                                                                #
# ------------------------------------------------------------------ #

@router.post("", response_model=StoryOut, status_code=status.HTTP_201_CREATED)
def create_story(
    payload: StoryCreate,
    user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    return _to_out(service.create(user_id, payload), 0)


@router.get("/nearby", response_model=StoryList)
def nearby_stories(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180),
    radius_km: float = Query(5, gt=0, le=100),
    _user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    stories = service.search_nearby(lat, lng, radius_km)
    return StoryList(count=len(stories), stories=_to_out_many(stories, service))


@router.get("/{story_id}", response_model=StoryOut)
def get_story(
    story_id: str,
    _user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    try:
        story = service.get(story_id)
        return _to_out(story, service.count_views(story_id))
    except StoryNotFound:
        raise HTTPException(status_code=404, detail="story not found or expired")


@router.post("/{story_id}/view", status_code=status.HTTP_204_NO_CONTENT)
def mark_viewed(
    story_id: str,
    user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    try:
        service.mark_viewed(story_id, user_id)
    except StoryNotFound:
        raise HTTPException(status_code=404, detail="story not found or expired")


@router.get("/{story_id}/viewers", response_model=ViewerList)
def list_viewers(
    story_id: str,
    user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    try:
        viewers = service.list_viewers(story_id, user_id)
    except StoryNotFound:
        raise HTTPException(status_code=404, detail="story not found or expired")
    except NotStoryAuthor:
        count = service.count_views(story_id)
        return ViewerList(count=count, viewers=[])
    return ViewerList(count=len(viewers), viewers=viewers)


@router.delete("/{story_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_story(
    story_id: str,
    user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    try:
        service.delete(story_id, user_id)
    except StoryNotFound:
        raise HTTPException(status_code=404, detail="story not found or expired")
    except NotStoryAuthor:
        raise HTTPException(status_code=403, detail="not your story")
