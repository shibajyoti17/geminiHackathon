"""Chat endpoints - Educational Q&A about reading."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.gemini import GeminiService

router = APIRouter()


class ChatMessage(BaseModel):
    """Chat message from user."""
    message: str
    context: Optional[str] = None  # Optional reading context


class ChatResponse(BaseModel):
    """Chat response from AI."""
    response: str
    suggestions: list[str]
    disclaimer: str = "This is educational information only. For learning concerns, please consult a qualified professional."


@router.post("/ask", response_model=ChatResponse)
async def ask_question(message: ChatMessage):
    """
    Ask an educational question about reading, words, or the current text.
    Provides helpful, encouraging responses for young learners.
    """
    gemini = GeminiService()
    
    response = await gemini.answer_reading_question(
        question=message.message,
        context=message.context
    )
    
    return ChatResponse(
        response=response["answer"],
        suggestions=response["follow_up_questions"]
    )


@router.post("/explain-word")
async def explain_word(word: str, context: Optional[str] = None):
    """Get a kid-friendly explanation of a word."""
    gemini = GeminiService()
    
    explanation = await gemini.explain_word(word, context)
    
    return {
        "word": word,
        "explanation": explanation["meaning"],
        "example": explanation["example_sentence"],
        "syllables": explanation["syllables"],
        "tips": explanation["memory_tips"],
        "disclaimer": "This is educational information to help with reading practice."
    }


@router.post("/encourage")
async def get_encouragement(situation: str):
    """Get contextual encouragement for the learner."""
    gemini = GeminiService()
    
    encouragement = await gemini.generate_encouragement(situation)
    
    return {
        "message": encouragement,
        "emoji": "🌟"
    }

