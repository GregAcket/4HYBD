from dataclasses import dataclass, asdict, fields as dc_fields
from typing import Optional


@dataclass
class Story:
    id: str
    author_id: str
    media_url: str
    media_type: str
    caption: Optional[str]
    lat: float
    lng: float
    created_at: int
    expires_at: int
    author_pseudo: Optional[str] = None
    author_avatar_url: Optional[str] = None
    location: Optional[str] = None

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict) -> "Story":
        known = {f.name for f in dc_fields(cls)}
        return cls(**{k: v for k, v in data.items() if k in known})
