"""Reading endpoints - core reading functionality."""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime

from app.database import get_db, ReadingSession, User
from app.models.schemas import (
    TextContent, 
    ReadingAnalysisRequest, 
    ReadingAnalysisResponse,
    AdaptedTextResponse,
    WordFeedback
)
from app.services.gemini import GeminiService

router = APIRouter()


@router.post("/session/start")
async def start_reading_session(
    user_id: int,
    text: TextContent,
    db: AsyncSession = Depends(get_db)
):
    """Start a new reading session."""
    # Verify user exists
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    session = ReadingSession(
        user_id=user_id,
        text_content=text.content,
        text_title=text.title,
        started_at=datetime.utcnow()
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    
    return {
        "session_id": session.id,
        "message": "Reading session started! Take your time and read at your own pace. 📚",
        "text": text.content,
        "title": text.title
    }


@router.post("/analyze", response_model=ReadingAnalysisResponse)
async def analyze_reading(
    request: ReadingAnalysisRequest,
    db: AsyncSession = Depends(get_db)
):
    """Analyze read-aloud audio and provide feedback."""
    session = await db.get(ReadingSession, request.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    gemini = GeminiService()
    
    # Analyze the reading using Gemini
    analysis = await gemini.analyze_reading(
        audio_base64=request.audio_base64,
        expected_text=request.expected_text
    )
    
    # Update session metrics
    session.words_read = analysis["words_analyzed"]
    session.words_correct = analysis["words_correct"]
    session.words_struggled = analysis["words_struggled"]
    session.accuracy_percentage = analysis["accuracy_percentage"]
    
    await db.commit()
    
    return ReadingAnalysisResponse(
        session_id=request.session_id,
        words_analyzed=analysis["words_analyzed"],
        words_correct=analysis["words_correct"],
        words_struggled=analysis["words_struggled"],
        accuracy_percentage=analysis["accuracy_percentage"],
        word_feedback=analysis["word_feedback"],
        encouragement=analysis["encouragement"],
        practice_suggestions=analysis["practice_suggestions"]
    )


@router.post("/adapt-text", response_model=AdaptedTextResponse)
async def adapt_text_for_reading(text: TextContent):
    """Adapt text for dyslexic-friendly reading."""
    gemini = GeminiService()
    adapted = await gemini.adapt_text(text.content, text.difficulty)
    
    return AdaptedTextResponse(
        original_text=text.content,
        adapted_text=adapted["adapted_text"],
        syllable_breakdown=adapted["syllable_breakdown"],
        difficult_words=adapted["difficult_words"],
        definitions=adapted["definitions"]
    )


@router.get("/sample-texts")
async def get_sample_texts(difficulty: str = "beginner"):
    """Get sample reading texts by difficulty level."""
    texts = {
        "beginner": [
            {
                "title": "The Friendly Cat",
                "content": "The cat sat on the mat. It was a big, soft mat. The cat was happy. It liked to nap in the sun.",
                "word_count": 26
            },
            {
                "title": "My Red Ball",
                "content": "I have a red ball. It is round and big. I like to play with my ball. I kick it and it rolls far.",
                "word_count": 27
            },
            {
                "title": "The Little Bird",
                "content": "A little bird sat in a tree. It sang a pretty song. The bird was blue and yellow. It flew away to find food.",
                "word_count": 28
            }
        ],
        "intermediate": [
            {
                "title": "The Magic Garden",
                "content": "There was a garden behind the old house. Flowers of every color grew there. Butterflies danced from bloom to bloom. It was a peaceful and beautiful place to visit.",
                "word_count": 32
            },
            {
                "title": "Adventure at the Beach",
                "content": "Last summer, we went to the beach. The waves were gentle and warm. We built a sandcastle with tall towers. Seashells decorated our creation. It was the best day ever.",
                "word_count": 35
            }
        ],
        "advanced": [
            {
                "title": "The Curious Explorer",
                "content": "Maya discovered an ancient map hidden in her grandmother's attic. The weathered paper showed mysterious symbols and a path through the forest. She decided to follow it, wondering what treasures or secrets might be waiting at the journey's end.",
                "word_count": 45
            }
        ]
    }
    
    return {
        "difficulty": difficulty,
        "texts": texts.get(difficulty, texts["beginner"]),
        "tip": "Start with shorter texts and work your way up. Every word you read is progress! 🌟"
    }


@router.post("/generate-story")
async def generate_custom_story(
    difficulty: str = "beginner",
    topic: str = None,
    word_count: int = None
):
    """
    Generate a new custom story using AI based on difficulty level and optional topic.
    
    - **difficulty**: beginner, intermediate, or advanced
    - **topic**: optional story theme (e.g., "animals", "space", "friendship")
    - **word_count**: optional target word count (defaults based on difficulty)
    """
    gemini = GeminiService()
    
    try:
        story = await gemini.generate_story(
            difficulty=difficulty,
            topic=topic,
            word_count_target=word_count
        )
        
        return {
            "success": True,
            "story": story,
            "message": f"📚 Here's a fresh {difficulty} story just for you!",
            "tip": "Take your time reading. Every new story helps you learn! 🌟"
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate story: {str(e)}"
        )


@router.get("/story-topics")
async def get_story_topics():
    """Get suggested topics for story generation."""
    return {
        "topics": [
            {"name": "Animals", "emoji": "🐾", "examples": ["cats", "dogs", "birds", "ocean animals"]},
            {"name": "Adventure", "emoji": "🗺️", "examples": ["treasure hunt", "exploring", "mystery"]},
            {"name": "Friendship", "emoji": "👫", "examples": ["making friends", "helping others", "teamwork"]},
            {"name": "Nature", "emoji": "🌳", "examples": ["seasons", "weather", "plants", "forest"]},
            {"name": "Space", "emoji": "🚀", "examples": ["planets", "stars", "astronauts"]},
            {"name": "Sports", "emoji": "⚽", "examples": ["soccer", "swimming", "games"]},
            {"name": "Magic", "emoji": "✨", "examples": ["wizards", "magical creatures", "spells"]},
            {"name": "Family", "emoji": "👨‍👩‍👧", "examples": ["siblings", "grandparents", "home"]},
            {"name": "School", "emoji": "📚", "examples": ["learning", "teachers", "classmates"]},
            {"name": "Seasons", "emoji": "🍂", "examples": ["summer fun", "winter snow", "spring flowers"]}
        ],
        "tip": "Pick a topic you're interested in - reading is more fun when you love the story! 🎉"
    }


@router.post("/session/{session_id}/complete")
async def complete_session(
    session_id: int,
    reading_time_seconds: int,
    db: AsyncSession = Depends(get_db)
):
    """Mark a reading session as complete."""
    session = await db.get(ReadingSession, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.completed_at = datetime.utcnow()
    session.reading_time_seconds = reading_time_seconds
    
    await db.commit()
    
    return {
        "session_id": session_id,
        "message": "Great job completing your reading session! 🎉",
        "stats": {
            "words_read": session.words_read,
            "accuracy": session.accuracy_percentage,
            "time_minutes": round(reading_time_seconds / 60, 1)
        }
    }

