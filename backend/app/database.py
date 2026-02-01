"""Database configuration and models."""
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import Column, Integer, String, DateTime, Float, Text, ForeignKey, Boolean
from datetime import datetime

from app.config import get_settings

settings = get_settings()

engine = create_async_engine(settings.database_url, echo=settings.debug)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    """Base class for all models."""
    pass


class User(Base):
    """User/learner model."""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=True)
    hashed_password = Column(String(255), nullable=True)
    is_parent = Column(Boolean, default=False)  # Parent or child account
    parent_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # For child accounts
    age = Column(Integer, nullable=True)
    reading_level = Column(String(20), default="beginner")  # beginner, intermediate, advanced
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Display preferences
    font_preference = Column(String(50), default="OpenDyslexic")
    letter_spacing = Column(Float, default=1.2)
    line_height = Column(Float, default=1.8)
    background_color = Column(String(20), default="#fffef0")  # Cream/warm white
    text_color = Column(String(20), default="#2c2c2c")


class ReadingSession(Base):
    """Reading session tracking."""
    __tablename__ = "reading_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    text_content = Column(Text, nullable=False)
    text_title = Column(String(200), nullable=True)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # Performance metrics
    words_read = Column(Integer, default=0)
    words_correct = Column(Integer, default=0)
    words_struggled = Column(Integer, default=0)
    reading_time_seconds = Column(Integer, default=0)
    accuracy_percentage = Column(Float, default=0.0)


class WordProgress(Base):
    """Track progress on individual words."""
    __tablename__ = "word_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    word = Column(String(100), nullable=False)
    times_seen = Column(Integer, default=0)
    times_correct = Column(Integer, default=0)
    times_struggled = Column(Integer, default=0)
    mastered = Column(Boolean, default=False)
    last_practiced = Column(DateTime, default=datetime.utcnow)


class Achievement(Base):
    """Gamification achievements."""
    __tablename__ = "achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    achievement_type = Column(String(50), nullable=False)  # streak, words_mastered, sessions_completed
    achievement_name = Column(String(100), nullable=False)
    earned_at = Column(DateTime, default=datetime.utcnow)
    badge_icon = Column(String(50), nullable=True)


async def init_db():
    """Initialize database tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db():
    """Dependency to get database session."""
    async with async_session() as session:
        yield session

