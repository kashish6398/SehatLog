from fastapi import APIRouter, HTTPException, status
from app.models.schemas import LoginRequest, SignupRequest, UserResponse
from app.auth.jwt_handler import verify_password, get_password_hash, create_access_token
from app.database import get_database
from datetime import datetime
import uuid

router = APIRouter()

@router.post("/login")
async def login(request: LoginRequest):
    """User login endpoint"""
    db = get_database()
    users_collection = db.users
    
    # Find user
    user = await users_collection.find_one({
        "email": request.email,
        "role": request.role
    })
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials or role mismatch"
        )
    
    # Verify password
    if not verify_password(request.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # Create access token
    token_data = {
        "user_id": user["user_id"],
        "email": user["email"],
        "role": user["role"],
        "name": user["name"],
        "hospital_id": user["hospital_id"]
    }
    access_token = create_access_token(data=token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "user_id": user["user_id"],
            "email": user["email"],
            "role": user["role"],
            "name": user["name"],
            "hospital_id": user["hospital_id"]
        }
    }

@router.post("/signup")
async def signup(request: SignupRequest):
    """User signup endpoint"""
    db = get_database()
    users_collection = db.users
    hospitals_collection = db.hospitals
    
    # Check if hospital exists
    hospital = await hospitals_collection.find_one({"hospital_id": request.hospital_id})
    if not hospital:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hospital not found"
        )
    
    # Check if user already exists
    existing_user = await users_collection.find_one({"email": request.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    # Create new user
    user_id = f"U{uuid.uuid4().hex[:8].upper()}"
    hashed_password = get_password_hash(request.password)
    
    new_user = {
        "user_id": user_id,
        "email": request.email,
        "password": hashed_password,
        "role": request.role,
        "name": request.name,
        "hospital_id": request.hospital_id,
        "created_at": datetime.utcnow()
    }
    
    await users_collection.insert_one(new_user)
    
    # Create access token
    token_data = {
        "user_id": user_id,
        "email": request.email,
        "role": request.role,
        "name": request.name,
        "hospital_id": request.hospital_id
    }
    access_token = create_access_token(data=token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "user_id": user_id,
            "email": request.email,
            "role": request.role,
            "name": request.name,
            "hospital_id": request.hospital_id
        }
    }

@router.get("/hospitals")
async def get_hospitals():
    """Get list of hospitals for signup"""
    db = get_database()
    hospitals_collection = db.hospitals
    
    hospitals = await hospitals_collection.find({}).to_list(length=100)
    
    return {
        "hospitals": [
            {
                "hospital_id": h["hospital_id"],
                "name": h["name"],
                "address": h.get("address", "")
            }
            for h in hospitals
        ]
    }
