from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import get_current_user, get_story_service
from app.core.exceptions import NotStoryAuthor, StoryNotFound
from app.schemas.story import StoryCreate, StoryList, StoryOut, ViewerList
from app.services.story_service import StoryService

router = APIRouter(prefix="/api/stories", tags=["stories"])


def _to_out(story) -> StoryOut:
    return StoryOut(**story.to_dict())


@router.post("", response_model=StoryOut, status_code=status.HTTP_201_CREATED)
def create_story(
    payload: StoryCreate,
    user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    return _to_out(service.create(user_id, payload))


@router.get("/nearby", response_model=StoryList)
def nearby_stories(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180),
    radius_km: float = Query(5, gt=0, le=100),
    _user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    stories = service.search_nearby(lat, lng, radius_km)
    return StoryList(count=len(stories), stories=[_to_out(s) for s in stories])


@router.get("/{story_id}", response_model=StoryOut)
def get_story(
    story_id: str,
    _user_id: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    try:
        return _to_out(service.get(story_id))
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
        raise HTTPException(status_code=403, detail="only the author can see viewers")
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
