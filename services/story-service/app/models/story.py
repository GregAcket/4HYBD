from dataclasses import dataclass, asdict
from typing import Optional


@dataclass
class Story:
    id: str
    author_id: str
    media_url: str
    media_type: str  # e.g., "image", "video"
    caption: Optional[str]
    lat: float
    lng: float
    created_at: int
    expires_at: int

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict) -> "Story":
        return cls(**data)
