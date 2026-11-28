from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from datetime import datetime, date, timedelta
from typing import Optional, List
import httpx

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.config import settings
from app.models.models import Event, Tag, User
from app.models.schemas import EventCreate, EventUpdate, EventResponse

router = APIRouter(prefix="/api/events", tags=["events"])


def _upsert_tags(db: Session, tag_names: List[str]) -> List[Tag]:
    tags = []
    for name in tag_names:
        tag = db.query(Tag).filter(Tag.name == name.lower()).first()
        if not tag:
            tag = Tag(name=name.lower())
            db.add(tag)
            db.flush()
        tags.append(tag)
    return tags


@router.post("/", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    data: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.date_end <= data.date_start:
        raise HTTPException(status_code=400, detail="End date must be after start date")
    event = Event(
        title=data.title,
        description=data.description,
        short_description=data.short_description,
        event_type=data.event_type,
        date_start=data.date_start,
        date_end=data.date_end,
        location=data.location,
        venue=data.venue,
        max_capacity=data.max_capacity,
        is_featured=data.is_featured,
        registration_deadline=data.registration_deadline,
        is_team_event=data.is_team_event,
        team_size_limit=data.team_size_limit,
        organizer_id=current_user.id,
    )
    event.tags = _upsert_tags(db, data.tags)
    db.add(event)
    db.commit()
    db.refresh(event)
    # Fire-and-forget AI indexing
    try:
        httpx.post(f"{settings.AI_SERVICE_URL}/index", json={
            "event_id": event.id,
            "title": event.title,
            "description": event.description or "",
            "event_type": event.event_type,
            "tags": [t.name for t in event.tags],
        }, timeout=5.0)
    except Exception:
        pass
    return event


@router.get("/upcoming", response_model=List[EventResponse])
def get_upcoming(db: Session = Depends(get_db)):
    now = datetime.utcnow()
    return (
        db.query(Event)
        .filter(Event.date_start >= now, Event.status == "published")
        .order_by(Event.date_start)
        .limit(10)
        .all()
    )


@router.get("/featured", response_model=List[EventResponse])
def get_featured(db: Session = Depends(get_db)):
    return (
        db.query(Event)
        .filter(Event.is_featured == True, Event.status == "published")
        .limit(6)
        .all()
    )


@router.get("/", response_model=List[EventResponse])
@router.get("", response_model=List[EventResponse])
def list_events(
    event_type: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    date_filter: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    featured: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Event).filter(Event.status != "cancelled")
    if event_type:
        q = q.filter(Event.event_type == event_type)
    if location:
        q = q.filter(Event.location.ilike(f"%{location}%"))
    if date_filter:
        today = date.today()
        if date_filter == "today":
            start = datetime.combine(today, datetime.min.time())
            end   = datetime.combine(today + timedelta(days=1), datetime.min.time())
            q = q.filter(Event.date_start >= start, Event.date_start < end)
        elif date_filter == "week":
            week_start = today - timedelta(days=today.weekday())
            week_end   = week_start + timedelta(days=7)
            q = q.filter(Event.date_start >= datetime.combine(week_start, datetime.min.time()),
                         Event.date_start <  datetime.combine(week_end,   datetime.min.time()))
        elif date_filter == "month":
            month_start = today.replace(day=1)
            month_end   = (month_start.replace(month=month_start.month % 12 + 1, day=1)
                           if month_start.month < 12
                           else month_start.replace(year=month_start.year + 1, month=1, day=1))
            q = q.filter(Event.date_start >= datetime.combine(month_start, datetime.min.time()),
                         Event.date_start <  datetime.combine(month_end,   datetime.min.time()))
    if search:
        q = q.filter(
            Event.title.ilike(f"%{search}%") | Event.description.ilike(f"%{search}%")
        )
    if featured is not None:
        q = q.filter(Event.is_featured == featured)
    return q.order_by(Event.date_start).limit(50).all()


@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    data: EventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    for field, value in data.model_dump(exclude_unset=True).items():
        if field == "tags":
            event.tags = _upsert_tags(db, value)
        else:
            setattr(event, field, value)
    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    event.status = "cancelled"
    db.commit()
