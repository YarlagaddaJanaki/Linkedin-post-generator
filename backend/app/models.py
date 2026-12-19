
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from backend.app.database import Base


class SavedPost(Base):
    __tablename__ = "saved_posts"

    id = Column(Integer, primary_key=True, index=True)

    # Post details
    content = Column(Text, nullable=False)
    post_type = Column(String(50), nullable=False, default="generated")

    # Original generation requirements
    topic = Column(String(255), nullable=True)
    tone = Column(String(100), nullable=True)
    length = Column(String(50), nullable=True)
    language = Column(String(100), nullable=True)
    audience = Column(String(255), nullable=True)
    requirements = Column(Text, nullable=True)

    # Timestamp
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
