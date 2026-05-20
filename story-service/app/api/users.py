from fastapi import APIRouter, Depends

from app.core.deps import get_auth_token, get_current_user, get_story_service
from app.schemas.story import StoryList, StoryOut, UserViewsOut
from app.services.story_service import StoryService

router = APIRouter(prefix="/api/stories/users", tags=["stories"])


@router.get("/{user_id}/views", response_model=UserViewsOut)
def get_user_total_views(
    user_id: str,
    _requesting_user: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    return UserViewsOut(
        user_id=user_id,
        total_views=service.total_views_by_user(user_id),
    )


@router.get("/{user_id}", response_model=StoryList)
def list_user_stories(
    user_id: str,
    _requesting_user: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
    auth_token: str | None = Depends(get_auth_token),
):
    stories = service.list_by_user(user_id)
    counts = service.count_views_bulk([s.id for s in stories])
    outs = [
        StoryOut(**s.to_dict(), view_count=counts.get(s.id, 0)) for s in stories
    ]
    stories_out = StoryService.hydrate_avatars(outs, auth_token)
    return StoryList(count=len(stories_out), stories=stories_out)
