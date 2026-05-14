# Story Service

Microservice FastAPI pour les stories éphémères de Snapshoot.
Stockage 100% Redis : TTL natif (24h) + index géo (`GEOSEARCH`).

## Auth

Pas d'auth interne : la gateway valide le JWT et injecte le header `X-User-Id`.
Tous les endpoints exigent ce header.

## Endpoints

| Méthode | Route | Description |
|---|---|---|
| POST | `/stories` | Créer une story (body: media_url, media_type, caption?, lat, lng) |
| GET | `/stories/nearby?lat=&lng=&radius_km=5` | Stories autour d'un point |
| GET | `/stories/{id}` | Détail d'une story |
| POST | `/stories/{id}/view` | Marquer comme vue |
| GET | `/stories/{id}/viewers` | Liste des viewers (auteur uniquement) |
| GET | `/users/{user_id}/stories` | Stories actives d'un user |
| DELETE | `/stories/{id}` | Supprimer (auteur uniquement) |

## Modèle Redis

```
story:{id}              STRING (JSON)   TTL 24h
stories:geo             GEO             index spatial des story ids
stories:user:{userId}   ZSET            timeline perso (score = createdAt)
story:{id}:viewers      SET             viewers
```
