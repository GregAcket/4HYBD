# Story Service

Microservice FastAPI pour les stories éphémères de Snapshoot.
Stockage 100% Redis : TTL natif (24h) + index géo (`GEOSEARCH`).

## Lancer

```bash
docker compose up --build
```

API sur http://localhost:8000 — docs interactives sur http://localhost:8000/docs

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

## Exemple

```bash
curl -X POST http://localhost:8000/stories \
  -H "Content-Type: application/json" \
  -H "X-User-Id: alice" \
  -d '{"media_url":"https://cdn/x.jpg","media_type":"image","lat":48.85,"lng":2.35}'

curl "http://localhost:8000/stories/nearby?lat=48.85&lng=2.35&radius_km=5" \
  -H "X-User-Id: bob"
```

## Architecture en couches

```
app/
├── main.py                  # création FastAPI + montage des routers
├── api/                     # couche HTTP : routers FastAPI, codes d'erreur HTTP
│   ├── health.py
│   ├── stories.py
│   └── users.py
├── services/                # logique métier (pure, sans HTTP ni Redis)
│   └── story_service.py
├── repositories/            # accès données (seul endroit qui parle à Redis)
│   └── story_repository.py
├── models/                  # entités du domaine (dataclass)
│   └── story.py
├── schemas/                 # DTO Pydantic (validation entrée/sortie HTTP)
│   └── story.py
└── core/                    # config, dépendances, exceptions
    ├── config.py
    ├── deps.py
    ├── exceptions.py
    └── redis_client.py
```

**Règle de dépendance** : `api` → `services` → `repositories`. Jamais l'inverse.
Les exceptions du domaine (`StoryNotFound`, `NotStoryAuthor`) sont traduites en codes HTTP **uniquement** dans la couche `api`.

## Modèle Redis

```
story:{id}              STRING (JSON)   TTL 24h
stories:geo             GEO             index spatial des story ids
stories:user:{userId}   ZSET            timeline perso (score = createdAt)
story:{id}:viewers      SET             viewers
```
