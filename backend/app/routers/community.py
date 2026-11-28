from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..core.database import get_db
from ..core.deps import get_current_user
from ..models.models import User, Post, Comment
from ..models.schemas import PostCreate, PostResponse, CommentCreate, CommentResponse

router = APIRouter(prefix="/api/posts", tags=["community"])


@router.post("/", response_model=PostResponse, status_code=201)
@router.post("", response_model=PostResponse, status_code=201)
def create_post(payload: PostCreate, db: Session = Depends(get_db), current: User = Depends(get_current_user)):
    post = Post(**payload.model_dump(), author_id=current.id)
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


@router.get("/", response_model=List[PostResponse])
@router.get("", response_model=List[PostResponse])
def list_posts(skip: int = 0, limit: int = 20, post_type: str = None, event_id: int = None, db: Session = Depends(get_db)):
    q = db.query(Post)
    if post_type:
        q = q.filter(Post.post_type == post_type)
    if event_id is not None:
        q = q.filter(Post.event_id == event_id)
    return q.order_by(Post.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{post_id}", response_model=PostResponse)
def get_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(404, "Post not found")
    return post


@router.post("/{post_id}/upvote", status_code=204)
def upvote_post(post_id: int, db: Session = Depends(get_db), current: User = Depends(get_current_user)):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(404, "Post not found")
    post.upvotes += 1
    db.commit()


@router.delete("/{post_id}", status_code=204)
def delete_post(post_id: int, db: Session = Depends(get_db), current: User = Depends(get_current_user)):
    post = db.query(Post).filter(Post.id == post_id, Post.author_id == current.id).first()
    if not post:
        raise HTTPException(404, "Post not found or not yours")
    db.delete(post)
    db.commit()


@router.post("/{post_id}/comments", response_model=CommentResponse, status_code=201)
def add_comment(post_id: int, payload: CommentCreate, db: Session = Depends(get_db), current: User = Depends(get_current_user)):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(404, "Post not found")
    comment = Comment(**payload.model_dump(), post_id=post_id, author_id=current.id)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


@router.get("/{post_id}/comments", response_model=List[CommentResponse])
def list_comments(post_id: int, db: Session = Depends(get_db)):
    return db.query(Comment).filter(Comment.post_id == post_id, Comment.parent_id == None).order_by(Comment.created_at).all()
