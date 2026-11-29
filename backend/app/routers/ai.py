from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
import httpx
from ..core.database import get_db
from ..core.config import settings
from ..models.models import Event
from ..models.schemas import (
    SearchQuery, SearchResult,
    RecommendRequest, GenerateDescriptionRequest,
    SummarizeFeedbackRequest, TeamMatchRequest,
)
from typing import List
from pydantic import BaseModel

router = APIRouter(prefix="/api/ai", tags=["ai"])


class GoogleEventsQuery(BaseModel):
    query: str
    event_type: str = ""   # hackathon | workshop | meetup | conference | ""


class GoogleEvent(BaseModel):
    title: str
    date: str | None = None
    location: str | None = None
    description: str | None = None
    link: str | None = None
    thumbnail: str | None = None
    source: str | None = None


@router.post("/search", response_model=List[SearchResult])
async def semantic_search(payload: SearchQuery, db: Session = Depends(get_db)):
    # Try AI vector search first
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/search",
                json={"query": payload.query, "limit": payload.limit},
            )
            results = resp.json().get("results", [])
            enriched = []
            for r in results:
                event = db.query(Event).filter(Event.id == r["event_id"]).first()
                if event:
                    enriched.append(SearchResult(
                        event_id=event.id,
                        title=event.title,
                        description=event.description,
                        event_type=event.event_type,
                        score=r["score"],
                        date_start=event.date_start,
                        location=event.location,
                    ))
            if enriched:
                return enriched
        except Exception:
            pass

    # Fallback: database text search when AI service unavailable or empty
    q = payload.query.strip()
    conditions = [
        Event.title.ilike(f"%{q}%"),
        Event.description.ilike(f"%{q}%"),
        Event.event_type.ilike(f"%{q}%"),
        Event.location.ilike(f"%{q}%"),
    ]
    # Also match singular form (e.g. "meetups" → "meetup")
    if q.endswith("s") and len(q) > 2:
        q_singular = q[:-1]
        conditions += [
            Event.title.ilike(f"%{q_singular}%"),
            Event.description.ilike(f"%{q_singular}%"),
            Event.event_type.ilike(f"%{q_singular}%"),
        ]
    events = (
        db.query(Event)
        .filter(Event.status != "cancelled", or_(*conditions))
        .order_by(Event.date_start)
        .limit(payload.limit)
        .all()
    )
    return [
        SearchResult(
            event_id=e.id,
            title=e.title,
            description=e.description,
            event_type=e.event_type,
            score=0.75,
            date_start=e.date_start,
            location=e.location,
        )
        for e in events
    ]


@router.post("/recommend")
async def recommend_events(payload: RecommendRequest):
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/recommend",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"recommendations": [], "message": "AI service unavailable"}


@router.post("/generate-description")
async def generate_description(payload: GenerateDescriptionRequest):
    async with httpx.AsyncClient(timeout=60) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/generate-description",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"description": "", "message": "AI service unavailable"}


@router.post("/summarize-feedback")
async def summarize_feedback(payload: SummarizeFeedbackRequest):
    async with httpx.AsyncClient(timeout=60) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/summarize-feedback",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"summary": "", "message": "AI service unavailable"}


@router.post("/team-match")
async def team_match(payload: TeamMatchRequest):
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/team-match",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"suggestions": [], "message": "AI service unavailable"}


@router.post("/google-events", response_model=List[GoogleEvent])
async def google_events_search(payload: GoogleEventsQuery):
    if not settings.SERPAPI_KEY:
        raise HTTPException(status_code=503, detail="SERPAPI_KEY not configured")

    # Build a targeted tech-event query
    type_keyword = payload.event_type.strip() if payload.event_type else ""
    base = payload.query.strip()
    if type_keyword:
        search_q = f"{type_keyword} {base}" if base else f"{type_keyword} tech events"
    else:
        # Default: target common tech event types when no specific type selected
        search_q = f"{base} hackathon OR workshop OR meetup OR conference" if base else "hackathon workshop meetup conference tech events"

    async with httpx.AsyncClient(timeout=15) as client:
        try:
            resp = await client.get(
                "https://serpapi.com/search",
                params={
                    "engine": "google_events",
                    "q": search_q,
                    "api_key": settings.SERPAPI_KEY,
                    "hl": "en",
                    "gl": "in",
                },
            )
            data = resp.json()
            if "error" in data:
                raise HTTPException(status_code=503, detail=data["error"])
            events_raw = data.get("events_results", [])
            results = []
            for ev in events_raw:
                venue = ev.get("venue", {})
                date_info = ev.get("date", {})
                date_str = date_info.get("when", "") if isinstance(date_info, dict) else str(date_info)
                loc = venue.get("name", "") if isinstance(venue, dict) else ""
                if not loc:
                    loc = ev.get("address", [""])[0] if isinstance(ev.get("address"), list) else ""
                results.append(GoogleEvent(
                    title=ev.get("title", ""),
                    date=date_str or None,
                    location=loc or None,
                    description=ev.get("description", None),
                    link=ev.get("link", None),
                    thumbnail=ev.get("thumbnail", None),
                    source=ev.get("source", {}).get("name") if isinstance(ev.get("source"), dict) else None,
                ))
            return results
        except HTTPException:
            raise
        except Exception:
            return []


@router.get("/health")
async def ai_health():
    async with httpx.AsyncClient(timeout=5) as client:
        try:
            resp = await client.get(f"{settings.AI_SERVICE_URL}/health")
            return resp.json()
        except Exception:
            return {"status": "unavailable"}
