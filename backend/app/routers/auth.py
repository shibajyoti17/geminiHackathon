"""Authentication endpoints - login, signup, user management."""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel, EmailStr
from typing import Optional

from app.database import get_db, User
from app.auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_active_user
)

router = APIRouter()


# Pydantic schemas
class UserCreate(BaseModel):
    """User registration schema."""
    name: str
    email: EmailStr
    password: str
    is_parent: bool = False
    age: Optional[int] = None
    reading_level: str = "beginner"


class UserLogin(BaseModel):
    """User login schema."""
    email: EmailStr
    password: str


class Token(BaseModel):
    """JWT token response."""
    access_token: str
    token_type: str


class UserResponse(BaseModel):
    """User data response."""
    id: int
    name: str
    email: Optional[str]
    is_parent: bool
    age: Optional[int]
    reading_level: str
    created_at: Optional[str] = None
    
    class Config:
        from_attributes = True


@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
async def signup(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """Register a new user (parent or child)."""
    # Check if email already exists
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hashed_password,
        is_parent=user_data.is_parent,
        age=user_data.age,
        reading_level=user_data.reading_level
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    # Create access token
    access_token = create_access_token(data={"sub": str(new_user.id)})
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.post("/login", response_model=Token)
async def login(
    user_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """Login with email and password."""
    # Find user by email
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    user = result.scalar_one_or_none()
    
    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verify password
    if not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.post("/token", response_model=Token)
async def login_with_form(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
):
    """OAuth2 compatible login endpoint (for swagger docs)."""
    # Find user by email (username field contains email)
    result = await db.execute(
        select(User).where(User.email == form_data.username)
    )
    user = result.scalar_one_or_none()
    
    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verify password
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user)
):
    """Get current user information."""
    return UserResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        is_parent=current_user.is_parent or False,
        age=current_user.age,
        reading_level=current_user.reading_level or 'beginner',
        created_at=current_user.created_at.isoformat() if current_user.created_at else None
    )


@router.post("/children", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_child_account(
    child_data: UserCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Parent creates a child account (no email/password required)."""
    if not current_user.is_parent:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only parent accounts can create child accounts"
        )
    
    # Create child account
    new_child = User(
        name=child_data.name,
        parent_id=current_user.id,
        is_parent=False,
        age=child_data.age,
        reading_level=child_data.reading_level
    )
    
    db.add(new_child)
    await db.commit()
    await db.refresh(new_child)
    
    return UserResponse(
        id=new_child.id,
        name=new_child.name,
        email=new_child.email,
        is_parent=new_child.is_parent,
        age=new_child.age,
        reading_level=new_child.reading_level,
        created_at=new_child.created_at.isoformat()
    )


@router.get("/children")
async def get_children(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all child accounts for a parent."""
    if not current_user.is_parent:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only parent accounts can view children"
        )
    
    result = await db.execute(
        select(User).where(User.parent_id == current_user.id)
    )
    children = result.scalars().all()
    
    return {
        "children": [
            UserResponse(
                id=child.id,
                name=child.name,
                email=child.email,
                is_parent=child.is_parent,
                age=child.age,
                reading_level=child.reading_level,
                created_at=child.created_at.isoformat()
            )
            for child in children
        ]
    }
