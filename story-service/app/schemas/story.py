from typing import List, Optional

from pydantic import BaseModel, Field


class StoryCreate(BaseModel):
    media_url: str
    media_type: str = Field(pattern="^(image|video)$")
    caption: Optional[str] = None
    author_pseudo: Optional[str] = None
    author_avatar_url: Optional[str] = None
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)


class StoryOut(BaseModel):
    id: str
    author_id: str
    author_pseudo: Optional[str]
    author_avatar_url: Optional[str]
    media_url: str
    media_type: str
    caption: Optional[str]
    lat: float
    lng: float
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
    author_pseudo: Optional[str]
    author_avatar_url: Optional[str]
    stories: List[StoryOut]


class ContactFeedPage(BaseModel):
    authors: List[ContactStoryGroup]
    next_skip: Optional[int]


class ViewerList(BaseModel):
    count: int
    viewers: List[str]
