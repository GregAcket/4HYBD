"""Lookup léger vers UserService pour hydrater pseudo + avatar sur les stories.

UserService est la source de vérité pour le profil utilisateur. Les stories ne stockent
plus `author_avatar_url` ; on le résout à la lecture via l'endpoint interne batch.

Un cache mémoire avec TTL court évite de hammer UserService sur chaque page de feed.
"""

import time
from typing import Dict, Iterable, List, Optional

import httpx

from app.core.config import settings


class _Entry:
    __slots__ = ("data", "expires_at")

    def __init__(self, data: Optional[Dict[str, Optional[str]]], expires_at: float):
        self.data = data
        self.expires_at = expires_at


class UserLookup:
    """Singleton minuscule, importé là où on a besoin d'hydrater les sorties."""

    def __init__(self) -> None:
        self._cache: Dict[str, _Entry] = {}

    def _now(self) -> float:
        return time.monotonic()

    def _put(self, uid: str, data: Optional[Dict[str, Optional[str]]]) -> None:
        self._cache[uid] = _Entry(data, self._now() + settings.user_lookup_ttl_seconds)

    def _get_fresh(self, uid: str) -> Optional[_Entry]:
        entry = self._cache.get(uid)
        if entry is None or entry.expires_at <= self._now():
            return None
        return entry

    def get_many(self, user_ids: Iterable[str]) -> Dict[str, Dict[str, Optional[str]]]:
        unique_ids = {uid for uid in user_ids if uid}
        result: Dict[str, Dict[str, Optional[str]]] = {}
        missing: List[str] = []

        for uid in unique_ids:
            entry = self._get_fresh(uid)
            if entry is None:
                missing.append(uid)
            elif entry.data is not None:
                result[uid] = entry.data

        if missing:
            fetched = self._fetch_batch(missing)
            for uid in missing:
                data = fetched.get(uid)
                self._put(uid, data)
                if data is not None:
                    result[uid] = data

        return result

    def _fetch_batch(self, user_ids: List[str]) -> Dict[str, Dict[str, Optional[str]]]:
        if not user_ids:
            return {}
        base = settings.user_service_url.rstrip("/")
        try:
            resp = httpx.get(
                f"{base}/api/users/internal",
                params={"ids": ",".join(user_ids)},
                timeout=3,
            )
            if resp.status_code != 200:
                return {}
            payload = resp.json()
        except Exception:
            return {}

        out: Dict[str, Dict[str, Optional[str]]] = {}
        for user in payload or []:
            uid = user.get("uid")
            if not uid:
                continue
            out[uid] = {
                "pseudo": user.get("pseudo"),
                "avatar_url": user.get("avatarUrl"),
            }
        return out


user_lookup = UserLookup()
