from fastapi import FastAPI

from app.api import health, stories, users


def create_app() -> FastAPI:
    app = FastAPI(title="Story Service")
    app.include_router(health.router)
    app.include_router(users.router)
    app.include_router(stories.router)
    return app


app = create_app()
