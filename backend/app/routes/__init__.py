
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import SavedPost
from backend.app.schemas import SavedPostCreate, SavedPostResponse

router = APIRouter(
    prefix="/saved-posts",
    tags=["Saved Posts"]
)


# Save a LinkedIn post
@router.post("/", response_model=SavedPostResponse)
def save_post(
    post: SavedPostCreate,
    db: Session = Depends(get_db)
):
    try:
        new_post = SavedPost(
            content=post.content,
            post_type=post.post_type
        )

        db.add(new_post)
        db.commit()
        db.refresh(new_post)

        return new_post

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save post"
        )


# Get all saved posts
@router.get("/", response_model=list[SavedPostResponse])
def get_saved_posts(db: Session = Depends(get_db)):
    return db.query(SavedPost).order_by(
        SavedPost.created_at.desc()
    ).all()


# Delete a saved post
@router.delete("/{post_id}")
def delete_saved_post(
    post_id: int,
    db: Session = Depends(get_db)
):
    post = db.query(SavedPost).filter(
        SavedPost.id == post_id
    ).first()

    if not post:
        raise HTTPException(
            status_code=404,
            detail="Saved post not found"
        )

    db.delete(post)
    db.commit()

    return {
        "success": True,
        "message": "Post deleted successfully"
    }
