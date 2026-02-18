from fastapi import APIRouter, HTTPException, status, Depends
from app.auth.jwt_handler import get_current_user, require_role
from app.database import get_database
from app.ai.clinical_ai import generate_discharge_draft, check_missing_documents
from datetime import datetime
import uuid

router = APIRouter()

@router.get("/patient/{patient_id}/draft")
async def generate_ai_discharge_draft(
    patient_id: str,
    current_user: dict = Depends(require_role(["admin", "doctor"]))
):
    """Generate AI-assisted discharge draft"""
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
            detail="Access denied"
        )
    
    # Get complete patient data
    notes = await db.notes.find({"patient_id": patient_id}).to_list(length=1000)
    lab_reports = await db.lab_reports.find({"patient_id": patient_id}).to_list(length=1000)
    prescriptions = await db.prescriptions.find({"patient_id": patient_id}).to_list(length=1000)
    documents = await db.documents.find({"patient_id": patient_id}).to_list(length=1000)
    
    # Clean MongoDB _id
    patient.pop("_id", None)
    for item in notes + lab_reports + prescriptions + documents:
        item.pop("_id", None)
    
    # Prepare data for AI
    patient_data = {
        "patient": patient,
        "notes": notes,
        "lab_reports": lab_reports,
        "prescriptions": prescriptions
    }
    
    # Generate AI draft
    discharge_draft = generate_discharge_draft(patient_data)
    
    # Check missing documents
    document_check = check_missing_documents({
        "patient_id": patient_id,
        "documents": documents
    })
    
    return {
        "patient_id": patient_id,
        "discharge_draft": discharge_draft,
        "document_check": document_check
    }

@router.post("/patient/{patient_id}")
async def create_discharge_report(
    patient_id: str,
    discharge_data: dict,
    current_user: dict = Depends(require_role(["admin"]))
):
    """Create official discharge report - Admin only"""
    db = get_database()
    patients_collection = db.patients
    discharge_collection = db.discharge_reports
    
    # Verify patient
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
    
    # Check if discharge already exists
    existing_discharge = await discharge_collection.find_one({"patient_id": patient_id})
    if existing_discharge:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Discharge report already exists for this patient"
        )
    
    # Get prescriptions for discharge
    prescriptions = await db.prescriptions.find({"patient_id": patient_id}).to_list(length=1000)
    
    prescription_list = []
    for rx in prescriptions:
        prescription_list.append({
            "medicine": rx.get("medicine_name"),
            "dosage": rx.get("dosage"),
            "frequency": rx.get("frequency"),
            "duration": rx.get("duration")
        })
    
    # Create discharge report
    discharge_id = f"DIS{uuid.uuid4().hex[:8].upper()}"
    
    discharge_report = {
        "discharge_id": discharge_id,
        "patient_id": patient_id,
        "hospital_id": current_user["hospital_id"],
        "admission_date": patient.get("admission_date"),
        "discharge_date": datetime.utcnow(),
        "diagnosis": discharge_data.get("diagnosis", ""),
        "treatment_summary": discharge_data.get("treatment_summary", ""),
        "prescriptions": prescription_list,
        "follow_up": discharge_data.get("follow_up", ""),
        "ai_generated": discharge_data.get("ai_generated", False),
        "reviewed_by": current_user["name"],
        "created_at": datetime.utcnow()
    }
    
    await discharge_collection.insert_one(discharge_report)
    
    # Update patient status
    await patients_collection.update_one(
        {"patient_id": patient_id},
        {"$set": {"status": "discharged"}}
    )
    
    discharge_report.pop("_id", None)
    
    return {
        "message": "Discharge report created successfully",
        "discharge": discharge_report
    }

@router.get("/patient/{patient_id}")
async def get_discharge_report(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get discharge report for a patient"""
    db = get_database()
    patients_collection = db.patients
    discharge_collection = db.discharge_reports
    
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
    
    # Get discharge report
    discharge = await discharge_collection.find_one({"patient_id": patient_id})
    
    if not discharge:
        return {"discharge": None, "message": "No discharge report found"}
    
    discharge.pop("_id", None)
    
    return {"discharge": discharge}
