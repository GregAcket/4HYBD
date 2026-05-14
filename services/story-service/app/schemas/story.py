from typing import List, Optional

from pydantic import BaseModel, Field


class StoryCreate(BaseModel):
    media_url: str
    media_type: str = Field(pattern="^(image|video)$")
    caption: Optional[str] = None
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)


class StoryOut(BaseModel):
    id: str
    author_id: str
    media_url: str
    media_type: str
    caption: Optional[str]
    lat: float
    lng: float
    created_at: int
    expires_at: int


class StoryList(BaseModel):
    count: int
    stories: List[StoryOut]


class ViewerList(BaseModel):
    count: int
    viewers: List[str]
