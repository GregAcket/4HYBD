from fastapi import APIRouter, Depends

from app.core.deps import get_current_user, get_story_service
from app.schemas.story import StoryList, StoryOut
from app.services.story_service import StoryService

router = APIRouter(prefix="/api/stories/users", tags=["stories"])


@router.get("/{user_id}", response_model=StoryList)
def list_user_stories(
    user_id: str,
    _requesting_user: str = Depends(get_current_user),
    service: StoryService = Depends(get_story_service),
):
    stories = service.list_by_user(user_id)
    return StoryList(
        count=len(stories),
        stories=[StoryOut(**s.to_dict()) for s in stories],
    )
