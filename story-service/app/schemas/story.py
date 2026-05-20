from typing import List, Optional

from pydantic import BaseModel, Field


class StoryCreate(BaseModel):
    media_url: str
    media_type: str = Field(pattern="^(image|video)$")
    caption: Optional[str] = None
    author_pseudo: Optional[str] = None
    lat: Optional[float] = Field(default=None, ge=-90, le=90)
    lng: Optional[float] = Field(default=None, ge=-180, le=180)


class StoryOut(BaseModel):
    id: str
    author_id: str
    author_pseudo: Optional[str] = None
    author_avatar_url: Optional[str] = None
    media_url: str
    media_type: str
    caption: Optional[str]
    lat: Optional[float] = None
    lng: Optional[float] = None
    location: Optional[str] = None
    created_at: int
    expires_at: int
    view_count: int = 0


class StoryList(BaseModel):
    count: int
    stories: List[StoryOut]


class FeedPage(BaseModel):
    stories: List[StoryOut]
    next_skip: Optional[int]


class ContactStoryGroup(BaseModel):
    author_id: str
    author_pseudo: Optional[str] = None
    author_avatar_url: Optional[str] = None
    stories: List[StoryOut]


class ContactFeedPage(BaseModel):
    authors: List[ContactStoryGroup]
    next_skip: Optional[int]


class ViewerList(BaseModel):
    count: int
    viewers: List[str]


class UserViewsOut(BaseModel):
    user_id: str
    total_views: int
