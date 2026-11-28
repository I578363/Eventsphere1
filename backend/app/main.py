from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import httpx
from .core.config import settings
from .core.database import Base, engine, SessionLocal
from .routers import auth, community, ai, notifications
from .routers import events, registrations, teams, certificates
from .models.models import Event

Base.metadata.create_all(bind=engine)


async def _index_all_events():
    if "localhost" in settings.AI_SERVICE_URL:
        return
    db = SessionLocal()
    try:
        published = db.query(Event).filter(Event.status == "published").all()
        async with httpx.AsyncClient(timeout=2) as client:
            for event in published:
                try:
                    await client.post(
                        f"{settings.AI_SERVICE_URL}/index",
                        json={
                            "event_id": event.id,
                            "title": event.title,
                            "description": event.description or "",
                            "event_type": event.event_type,
                            "tags": [t.name for t in event.tags],
                        },
                    )
                except Exception:
                    pass
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await _index_all_events()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="AI-powered event discovery and community platform",
    lifespan=lifespan,
    redirect_slashes=False,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(registrations.router)
app.include_router(teams.router)
app.include_router(certificates.router)
app.include_router(community.router)
app.include_router(ai.router)
app.include_router(notifications.router)


@app.get("/")
def root():
    return {"name": settings.APP_NAME, "version": settings.VERSION, "status": "running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
