from fastapi import APIRouter, HTTPException, status, Depends
from app.auth.jwt_handler import get_current_user, require_role
from app.models.schemas import PrescriptionCreateRequest
from app.database import get_database
from datetime import datetime
import uuid

router = APIRouter()

@router.post("/")
async def create_prescription(
    request: PrescriptionCreateRequest,
    current_user: dict = Depends(require_role(["doctor"]))
):
    """Create prescription - Doctor only"""
    db = get_database()
    patients_collection = db.patients
    prescriptions_collection = db.prescriptions
    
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
    
    # Create prescription
    prescription_id = f"P{uuid.uuid4().hex[:8].upper()}"
    
    new_prescription = {
        "prescription_id": prescription_id,
        "patient_id": request.patient_id,
        "hospital_id": current_user["hospital_id"],
        "doctor_id": current_user["user_id"],
        "doctor_name": current_user["name"],
        "medicine_name": request.medicine_name,
        "dosage": request.dosage,
        "frequency": request.frequency,
        "duration": request.duration,
        "prescribed_at": datetime.utcnow()
    }
    
    await prescriptions_collection.insert_one(new_prescription)
    
    new_prescription.pop("_id", None)
    
    return {
        "message": "Prescription added successfully",
        "prescription": new_prescription
    }

@router.get("/patient/{patient_id}")
async def get_patient_prescriptions(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all prescriptions for a patient"""
    db = get_database()
    patients_collection = db.patients
    prescriptions_collection = db.prescriptions
    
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
    
    # Get prescriptions
    prescriptions = await prescriptions_collection.find({"patient_id": patient_id}).sort("prescribed_at", -1).to_list(length=1000)
    
    for prescription in prescriptions:
        prescription.pop("_id", None)
    
    return {
        "prescriptions": prescriptions,
        "count": len(prescriptions)
    }

@router.delete("/{prescription_id}")
async def delete_prescription(
    prescription_id: str,
    current_user: dict = Depends(require_role(["doctor"]))
):
    """Delete prescription - Doctor only"""
    db = get_database()
    prescriptions_collection = db.prescriptions
    
    prescription = await prescriptions_collection.find_one({"prescription_id": prescription_id})
    
    if not prescription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prescription not found"
        )
    
    # Verify hospital match and doctor ownership
    if prescription["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    await prescriptions_collection.delete_one({"prescription_id": prescription_id})
    
    return {"message": "Prescription deleted successfully"}
