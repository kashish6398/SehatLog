from fastapi import APIRouter, HTTPException, status, Depends
from app.auth.jwt_handler import get_current_user, require_role
from app.models.schemas import NoteCreateRequest
from app.database import get_database
from app.ai.clinical_ai import generate_clinical_summary
from datetime import datetime
import uuid

router = APIRouter()

@router.post("/")
async def create_note(
    request: NoteCreateRequest,
    current_user: dict = Depends(require_role(["doctor"]))
):
    """Create clinical note - Doctor only"""
    db = get_database()
    patients_collection = db.patients
    notes_collection = db.notes
    
    # Verify patient exists and belongs to same hospital
    patient = await patients_collection.find_one({"patient_id": request.patient_id})
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    if patient["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Patient belongs to different hospital"
        )
    
    # Create note
    note_id = f"N{uuid.uuid4().hex[:8].upper()}"
    
    new_note = {
        "note_id": note_id,
        "patient_id": request.patient_id,
        "hospital_id": current_user["hospital_id"],
        "doctor_id": current_user["user_id"],
        "doctor_name": current_user["name"],
        "content": request.content,
        "category": request.category,
        "timestamp": datetime.utcnow()
    }
    
    await notes_collection.insert_one(new_note)
    
    new_note.pop("_id", None)
    
    return {
        "message": "Clinical note added successfully",
        "note": new_note
    }

@router.get("/patient/{patient_id}")
async def get_patient_notes(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all notes for a patient"""
    db = get_database()
    patients_collection = db.patients
    notes_collection = db.notes
    
    # Verify patient and hospital
    patient = await patients_collection.find_one({"patient_id": patient_id})
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    if patient["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Get notes
    notes = await notes_collection.find({"patient_id": patient_id}).sort("timestamp", -1).to_list(length=1000)
    
    for note in notes:
        note.pop("_id", None)
    
    return {
        "notes": notes,
        "count": len(notes)
    }

@router.get("/patient/{patient_id}/ai-summary")
async def get_ai_clinical_summary(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get AI-generated clinical summary"""
    db = get_database()
    patients_collection = db.patients
    notes_collection = db.notes
    
    # Verify patient and hospital
    patient = await patients_collection.find_one({"patient_id": patient_id})
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    if patient["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Get all notes
    notes = await notes_collection.find({"patient_id": patient_id}).to_list(length=1000)
    
    # Convert MongoDB documents to dict
    notes_data = []
    for note in notes:
        notes_data.append({
            "content": note.get("content", ""),
            "category": note.get("category", ""),
            "timestamp": note.get("timestamp", ""),
            "doctor_name": note.get("doctor_name", "")
        })
    
    # Generate AI summary
    ai_summary = generate_clinical_summary(notes_data)
    
    return {
        "patient_id": patient_id,
        "ai_summary": ai_summary
    }
