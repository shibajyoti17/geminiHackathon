"""Progress endpoints - tracking and achievements."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta

from app.database import get_db, User, ReadingSession, WordProgress, Achievement
from app.models.schemas import (
    UserCreate,
    UserResponse,
    UserPreferences,
    ProgressStats,
    SessionSummary,
    AchievementResponse
)

router = APIRouter()


# ============ User Management ============

@router.post("/users", response_model=UserResponse)
async def create_user(
    user: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new user/learner."""
    db_user = User(
        name=user.name,
        age=user.age,
        reading_level=user.reading_level
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    
    return db_user


@router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get user by ID."""
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.put("/users/{user_id}/preferences")
async def update_preferences(
    user_id: int,
    preferences: UserPreferences,
    db: AsyncSession = Depends(get_db)
):
    """Update user display preferences."""
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.font_preference = preferences.font_preference
    user.letter_spacing = preferences.letter_spacing
    user.line_height = preferences.line_height
    user.background_color = preferences.background_color
    user.text_color = preferences.text_color
    
    await db.commit()
    
    return {
        "message": "Preferences updated! Your reading view will look just right for you. ✨",
        "preferences": preferences
    }


# ============ Progress Tracking ============

@router.get("/users/{user_id}/stats", response_model=ProgressStats)
async def get_user_stats(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get comprehensive progress statistics for a user."""
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get session stats
    sessions_result = await db.execute(
        select(func.count(ReadingSession.id), func.sum(ReadingSession.words_read), func.avg(ReadingSession.accuracy_percentage))
        .where(ReadingSession.user_id == user_id)
    )
    session_stats = sessions_result.one()
    
    # Get word progress stats
    words_result = await db.execute(
        select(func.count(WordProgress.id))
        .where(WordProgress.user_id == user_id, WordProgress.mastered == True)
    )
    words_mastered = words_result.scalar() or 0
    
    # Get struggling words
    struggling_result = await db.execute(
        select(WordProgress.word)
        .where(WordProgress.user_id == user_id, WordProgress.mastered == False)
        .order_by(WordProgress.times_struggled.desc())
        .limit(5)
    )
    struggling_words = [w for w in struggling_result.scalars().all()]
    
    # Get recently mastered
    mastered_result = await db.execute(
        select(WordProgress.word)
        .where(WordProgress.user_id == user_id, WordProgress.mastered == True)
        .order_by(WordProgress.last_practiced.desc())
        .limit(5)
    )
    recently_mastered = [w for w in mastered_result.scalars().all()]
    
    # Get achievements
    achievements_result = await db.execute(
        select(Achievement.achievement_name)
        .where(Achievement.user_id == user_id)
    )
    achievements = [a for a in achievements_result.scalars().all()]
    
    # Calculate streak (simplified)
    streak = await calculate_streak(user_id, db)
    
    return ProgressStats(
        user_id=user_id,
        total_sessions=session_stats[0] or 0,
        total_words_read=session_stats[1] or 0,
        average_accuracy=round(session_stats[2] or 0, 1),
        words_mastered=words_mastered,
        current_streak=streak,
        achievements=achievements,
        struggling_words=struggling_words,
        recently_mastered=recently_mastered
    )


async def calculate_streak(user_id: int, db: AsyncSession) -> int:
    """Calculate current reading streak in days."""
    result = await db.execute(
        select(ReadingSession.started_at)
        .where(ReadingSession.user_id == user_id)
        .order_by(ReadingSession.started_at.desc())
        .limit(30)
    )
    dates = [r.date() for r in result.scalars().all()]
    
    if not dates:
        return 0
    
    streak = 0
    current_date = datetime.utcnow().date()
    
    for date in dates:
        if date == current_date - timedelta(days=streak):
            streak += 1
        else:
            break
    
    return streak


@router.get("/users/{user_id}/sessions")
async def get_user_sessions(
    user_id: int,
    limit: int = 10,
    db: AsyncSession = Depends(get_db)
):
    """Get recent reading sessions for a user."""
    result = await db.execute(
        select(ReadingSession)
        .where(ReadingSession.user_id == user_id)
        .order_by(ReadingSession.started_at.desc())
        .limit(limit)
    )
    sessions = result.scalars().all()
    
    return {
        "user_id": user_id,
        "sessions": [
            SessionSummary(
                id=s.id,
                text_title=s.text_title,
                started_at=s.started_at,
                completed_at=s.completed_at,
                words_read=s.words_read,
                accuracy_percentage=s.accuracy_percentage,
                duration_minutes=round(s.reading_time_seconds / 60, 1) if s.reading_time_seconds else 0
            )
            for s in sessions
        ]
    }


# ============ Achievements ============

@router.get("/users/{user_id}/achievements")
async def get_user_achievements(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get all achievements for a user."""
    result = await db.execute(
        select(Achievement)
        .where(Achievement.user_id == user_id)
        .order_by(Achievement.earned_at.desc())
    )
    achievements = result.scalars().all()
    
    # Define all possible achievements
    all_achievements = {
        "first_session": {"name": "First Steps 👣", "icon": "👣", "description": "Complete your first reading session"},
        "five_sessions": {"name": "Getting Started 📖", "icon": "📖", "description": "Complete 5 reading sessions"},
        "twenty_sessions": {"name": "Dedicated Reader 📚", "icon": "📚", "description": "Complete 20 reading sessions"},
        "first_word_mastered": {"name": "Word Master 🌟", "icon": "🌟", "description": "Master your first word"},
        "ten_words_mastered": {"name": "Vocabulary Builder 🏆", "icon": "🏆", "description": "Master 10 words"},
        "three_day_streak": {"name": "On a Roll 🔥", "icon": "🔥", "description": "Read for 3 days in a row"},
        "seven_day_streak": {"name": "Week Warrior 💪", "icon": "💪", "description": "Read for 7 days in a row"},
        "accuracy_star": {"name": "Accuracy Star ⭐", "icon": "⭐", "description": "Achieve 90%+ accuracy in a session"},
    }
    
    earned = {a.achievement_type for a in achievements}
    
    return {
        "user_id": user_id,
        "earned": [
            AchievementResponse(
                achievement_name=a.achievement_name,
                achievement_type=a.achievement_type,
                badge_icon=a.badge_icon or "🏅",
                earned_at=a.earned_at,
                message=f"You earned this on {a.earned_at.strftime('%B %d, %Y')}!"
            )
            for a in achievements
        ],
        "available": [
            {
                "type": k,
                "name": v["name"],
                "icon": v["icon"],
                "description": v["description"],
                "earned": k in earned
            }
            for k, v in all_achievements.items()
        ],
        "encouragement": "Keep reading to unlock more achievements! 🎯"
    }


@router.post("/users/{user_id}/check-achievements")
async def check_and_award_achievements(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Check and award any new achievements."""
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get current stats
    stats = await get_user_stats(user_id, db)
    
    # Get existing achievements
    result = await db.execute(
        select(Achievement.achievement_type)
        .where(Achievement.user_id == user_id)
    )
    existing = set(result.scalars().all())
    
    new_achievements = []
    
    # Check for new achievements
    checks = [
        ("first_session", stats.total_sessions >= 1, "First Steps 👣", "👣"),
        ("five_sessions", stats.total_sessions >= 5, "Getting Started 📖", "📖"),
        ("twenty_sessions", stats.total_sessions >= 20, "Dedicated Reader 📚", "📚"),
        ("first_word_mastered", stats.words_mastered >= 1, "Word Master 🌟", "🌟"),
        ("ten_words_mastered", stats.words_mastered >= 10, "Vocabulary Builder 🏆", "🏆"),
        ("three_day_streak", stats.current_streak >= 3, "On a Roll 🔥", "🔥"),
        ("seven_day_streak", stats.current_streak >= 7, "Week Warrior 💪", "💪"),
        ("accuracy_star", stats.average_accuracy >= 90, "Accuracy Star ⭐", "⭐"),
    ]
    
    for achievement_type, condition, name, icon in checks:
        if condition and achievement_type not in existing:
            achievement = Achievement(
                user_id=user_id,
                achievement_type=achievement_type,
                achievement_name=name,
                badge_icon=icon
            )
            db.add(achievement)
            new_achievements.append({
                "type": achievement_type,
                "name": name,
                "icon": icon
            })
    
    await db.commit()
    
    if new_achievements:
        return {
            "new_achievements": new_achievements,
            "message": f"🎉 Congratulations! You earned {len(new_achievements)} new achievement(s)!"
        }
    
    return {
        "new_achievements": [],
        "message": "Keep going! More achievements are waiting for you! 💫"
    }

