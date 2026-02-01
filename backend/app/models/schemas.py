"""Pydantic schemas for API requests and responses."""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


# ============ User Schemas ============

class UserCreate(BaseModel):
    """Schema for creating a new user."""
    name: str = Field(..., min_length=1, max_length=100)
    age: Optional[int] = Field(None, ge=4, le=18)
    reading_level: str = Field(default="beginner")


class UserPreferences(BaseModel):
    """User display preferences."""
    font_preference: str = "OpenDyslexic"
    letter_spacing: float = Field(default=1.2, ge=0.5, le=3.0)
    line_height: float = Field(default=1.8, ge=1.0, le=4.0)
    background_color: str = "#fffef0"
    text_color: str = "#2c2c2c"


class UserResponse(BaseModel):
    """User response schema."""
    id: int
    name: str
    age: Optional[int]
    reading_level: str
    font_preference: str
    letter_spacing: float
    line_height: float
    background_color: str
    text_color: str
    created_at: datetime

    class Config:
        from_attributes = True


# ============ Reading Schemas ============

class TextContent(BaseModel):
    """Text content for reading."""
    title: Optional[str] = None
    content: str = Field(..., min_length=1)
    difficulty: str = Field(default="beginner")  # beginner, intermediate, advanced


class ReadingAnalysisRequest(BaseModel):
    """Request for analyzing read-aloud audio."""
    session_id: int
    audio_base64: str  # Base64 encoded audio
    expected_text: str


class WordFeedback(BaseModel):
    """Feedback for a single word."""
    word: str
    status: str  # correct, struggled, skipped
    phonemes: Optional[list[str]] = None
    suggestion: Optional[str] = None


class ReadingAnalysisResponse(BaseModel):
    """Response from reading analysis."""
    session_id: int
    words_analyzed: int
    words_correct: int
    words_struggled: int
    accuracy_percentage: float
    word_feedback: list[WordFeedback]
    encouragement: str
    practice_suggestions: list[str]
    disclaimer: str = "This is educational feedback to support reading practice, not a diagnostic assessment."


class AdaptedTextResponse(BaseModel):
    """Text adapted for dyslexic readers."""
    original_text: str
    adapted_text: str
    syllable_breakdown: dict[str, list[str]]  # word -> syllables
    difficult_words: list[str]
    definitions: dict[str, str]  # word -> simple definition


# ============ Practice Schemas ============

class PracticeWordRequest(BaseModel):
    """Request to practice a specific word."""
    user_id: int
    word: str
    audio_base64: Optional[str] = None


class PracticeWordResponse(BaseModel):
    """Response for word practice."""
    word: str
    phonetic_spelling: str
    syllables: list[str]
    audio_url: Optional[str] = None  # TTS audio
    example_sentence: str
    encouragement: str
    tips: list[str]


class PhonemeExercise(BaseModel):
    """Phoneme practice exercise."""
    phoneme: str
    example_words: list[str]
    practice_sentence: str
    audio_url: Optional[str] = None


# ============ Progress Schemas ============

class SessionSummary(BaseModel):
    """Summary of a reading session."""
    id: int
    text_title: Optional[str]
    started_at: datetime
    completed_at: Optional[datetime]
    words_read: int
    accuracy_percentage: float
    duration_minutes: float

    class Config:
        from_attributes = True


class ProgressStats(BaseModel):
    """Overall progress statistics."""
    user_id: int
    total_sessions: int
    total_words_read: int
    average_accuracy: float
    words_mastered: int
    current_streak: int
    achievements: list[str]
    struggling_words: list[str]
    recently_mastered: list[str]


class AchievementResponse(BaseModel):
    """Achievement earned."""
    achievement_name: str
    achievement_type: str
    badge_icon: str
    earned_at: datetime
    message: str

