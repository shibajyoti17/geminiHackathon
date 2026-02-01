"""Practice endpoints - word and phoneme practice."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime

from app.database import get_db, WordProgress, User
from app.models.schemas import (
    PracticeWordRequest,
    PracticeWordResponse,
    PhonemeExercise
)
from app.services.gemini import GeminiService

router = APIRouter()


@router.post("/word", response_model=PracticeWordResponse)
async def practice_word(
    request: PracticeWordRequest,
    db: AsyncSession = Depends(get_db)
):
    """Get practice materials for a specific word."""
    gemini = GeminiService()
    
    # Get word practice content from Gemini
    practice_content = await gemini.get_word_practice(request.word)
    
    # Track word progress
    result = await db.execute(
        select(WordProgress).where(
            WordProgress.user_id == request.user_id,
            WordProgress.word == request.word.lower()
        )
    )
    word_progress = result.scalar_one_or_none()
    
    if word_progress:
        word_progress.times_seen += 1
        word_progress.last_practiced = datetime.utcnow()
    else:
        word_progress = WordProgress(
            user_id=request.user_id,
            word=request.word.lower(),
            times_seen=1
        )
        db.add(word_progress)
    
    await db.commit()
    
    return PracticeWordResponse(
        word=request.word,
        phonetic_spelling=practice_content["phonetic"],
        syllables=practice_content["syllables"],
        example_sentence=practice_content["example_sentence"],
        encouragement=practice_content["encouragement"],
        tips=practice_content["tips"]
    )


@router.get("/phonemes/{phoneme}")
async def get_phoneme_exercise(phoneme: str) -> PhonemeExercise:
    """Get exercises for practicing a specific phoneme."""
    gemini = GeminiService()
    exercise = await gemini.get_phoneme_exercise(phoneme)
    
    return PhonemeExercise(
        phoneme=phoneme,
        example_words=exercise["example_words"],
        practice_sentence=exercise["practice_sentence"]
    )


@router.get("/generate-words")
async def generate_practice_words(
    difficulty: str = "intermediate",
    count: int = 6
):
    """Generate fresh practice words using AI."""
    gemini = GeminiService()
    words = await gemini.generate_practice_words(difficulty=difficulty, count=count)
    
    return {
        "words": words,
        "difficulty": difficulty,
        "generated": True
    }


@router.get("/struggling-words/{user_id}")
async def get_struggling_words(
    user_id: int,
    limit: int = 10,
    db: AsyncSession = Depends(get_db)
):
    """Get words the user struggles with most."""
    result = await db.execute(
        select(WordProgress)
        .where(
            WordProgress.user_id == user_id,
            WordProgress.mastered == False
        )
        .order_by(WordProgress.times_struggled.desc())
        .limit(limit)
    )
    words = result.scalars().all()
    
    struggling_words = [
        {
            "word": w.word,
            "times_seen": w.times_seen,
            "times_struggled": w.times_struggled,
            "success_rate": round(w.times_correct / max(w.times_seen, 1) * 100, 1)
        }
        for w in words
    ]
    
    # If no struggling words found, generate practice words using AI
    if len(struggling_words) == 0:
        gemini = GeminiService()
        generated = await gemini.generate_practice_words(difficulty="intermediate", count=limit)
        struggling_words = [
            {
                "word": w.get("word", ""),
                "times_seen": 0,
                "times_struggled": 0,
                "success_rate": 0,
                "_generated": True
            }
            for w in generated if w.get("word")
        ]
    
    return {
        "user_id": user_id,
        "struggling_words": struggling_words,
        "tip": "Practice makes progress! Let's work on these words together. 💪"
    }


@router.post("/word/{word}/mark-correct")
async def mark_word_correct(
    word: str,
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Mark a word as correctly read."""
    result = await db.execute(
        select(WordProgress).where(
            WordProgress.user_id == user_id,
            WordProgress.word == word.lower()
        )
    )
    word_progress = result.scalar_one_or_none()
    
    if word_progress:
        word_progress.times_correct += 1
        word_progress.last_practiced = datetime.utcnow()
        
        # Check if word should be marked as mastered (read correctly 5+ times)
        if word_progress.times_correct >= 5 and not word_progress.mastered:
            word_progress.mastered = True
            await db.commit()
            return {
                "word": word,
                "status": "mastered",
                "message": f"🌟 Amazing! You've mastered '{word}'! Keep up the great work!"
            }
        
        await db.commit()
    
    return {
        "word": word,
        "status": "correct",
        "message": "Great job! 👏"
    }


@router.post("/word/{word}/mark-struggled")
async def mark_word_struggled(
    word: str,
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Mark a word as struggled."""
    result = await db.execute(
        select(WordProgress).where(
            WordProgress.user_id == user_id,
            WordProgress.word == word.lower()
        )
    )
    word_progress = result.scalar_one_or_none()
    
    if word_progress:
        word_progress.times_struggled += 1
        word_progress.last_practiced = datetime.utcnow()
        await db.commit()
    
    return {
        "word": word,
        "status": "practice_needed",
        "message": f"No worries! '{word}' is a tricky one. Let's practice it together! 🤗"
    }


@router.get("/games/word-match/{user_id}")
async def get_word_match_game(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a word matching game based on user's practice words."""
    # Get words user has practiced
    result = await db.execute(
        select(WordProgress)
        .where(WordProgress.user_id == user_id)
        .order_by(WordProgress.last_practiced.desc())
        .limit(8)
    )
    words = result.scalars().all()
    
    gemini = GeminiService()
    game_data = await gemini.create_word_match_game([w.word for w in words])
    
    return {
        "game_type": "word_match",
        "instructions": "Match each word to its picture or meaning!",
        "pairs": game_data["pairs"],
        "encouragement": "You can do this! Take your time. 🎮"
    }

