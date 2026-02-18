from fastapi import APIRouter, HTTPException, status, Depends
from app.auth.jwt_handler import get_current_user, require_role
from app.database import get_database
from datetime import datetime

router = APIRouter()

@router.get("/{patient_id}")
async def get_patient(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get patient details - verifies hospital match"""
    db = get_database()
    patients_collection = db.patients
    
    # Find patient
    patient = await patients_collection.find_one({"patient_id": patient_id})
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Verify hospital match
    if patient["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Patient belongs to different hospital"
        )
    
    # Remove MongoDB _id
    patient.pop("_id", None)
    
    return {"patient": patient}

@router.get("/search/by-hospital")
async def search_patients(
    current_user: dict = Depends(require_role(["admin", "doctor"]))
):
    """Get all patients in current user's hospital"""
    db = get_database()
    patients_collection = db.patients
    
    patients = await patients_collection.find({
        "hospital_id": current_user["hospital_id"]
    }).to_list(length=1000)
    
    # Remove MongoDB _id
    for patient in patients:
        patient.pop("_id", None)
    
    return {
        "patients": patients,
        "count": len(patients)
    }

@router.get("/{patient_id}/complete")
async def get_complete_patient_record(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get complete patient record with all related data"""
    db = get_database()
    
    # Get patient
    patient = await db.patients.find_one({"patient_id": patient_id})
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Verify hospital match
    if patient["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Patient belongs to different hospital"
        )
    
    # Get all related data
    notes = await db.notes.find({"patient_id": patient_id}).to_list(length=1000)
    lab_reports = await db.lab_reports.find({"patient_id": patient_id}).to_list(length=1000)
    prescriptions = await db.prescriptions.find({"patient_id": patient_id}).to_list(length=1000)
    documents = await db.documents.find({"patient_id": patient_id}).to_list(length=1000)
    discharge = await db.discharge_reports.find_one({"patient_id": patient_id})
    
    # Remove MongoDB _id from all documents
    patient.pop("_id", None)
    for item in notes + lab_reports + prescriptions + documents:
        item.pop("_id", None)
    if discharge:
        discharge.pop("_id", None)
    
    return {
        "patient": patient,
        "notes": notes,
        "lab_reports": lab_reports,
        "prescriptions": prescriptions,
        "documents": documents,
        "discharge": discharge
    }

@router.post("/create")
async def create_patient(
    patient: dict,
    current_user: dict = Depends(require_role(["admin"]))
):
    """
    Create new patient - Only Admin can create
    """
    db = get_database()
    patients_collection = db.patients

    # Generate custom patient_id
    patient_id = f"PAT-{int(datetime.utcnow().timestamp())}"

    new_patient = {
        "patient_id": patient_id,
        "hospital_id": current_user["hospital_id"],
        "name": patient.get("name"),
        "age": patient.get("age"),
        "gender": patient.get("gender"),
        "created_at": datetime.utcnow()
    }

    await patients_collection.insert_one(new_patient)

    new_patient.pop("_id", None)

    return {
        "message": "Patient created successfully",
        "patient": new_patient
    }

