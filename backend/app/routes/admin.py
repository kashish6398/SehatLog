from fastapi import APIRouter, HTTPException, status, Depends
from app.auth.jwt_handler import get_current_user, require_role
from app.database import get_database

router = APIRouter()

@router.get("/dashboard/stats")
async def get_dashboard_stats(
    current_user: dict = Depends(require_role(["admin"]))
):
    """Get dashboard statistics for admin"""
    db = get_database()
    hospital_id = current_user["hospital_id"]
    
    # Count patients
    total_patients = await db.patients.count_documents({"hospital_id": hospital_id})
    admitted_patients = await db.patients.count_documents({
        "hospital_id": hospital_id,
        "status": "admitted"
    })
    discharged_patients = await db.patients.count_documents({
        "hospital_id": hospital_id,
        "status": "discharged"
    })
    
    # Count records
    total_notes = await db.notes.count_documents({"hospital_id": hospital_id})
    total_lab_reports = await db.lab_reports.count_documents({"hospital_id": hospital_id})
    total_prescriptions = await db.prescriptions.count_documents({"hospital_id": hospital_id})
    total_documents = await db.documents.count_documents({"hospital_id": hospital_id})
    
    return {
        "patients": {
            "total": total_patients,
            "admitted": admitted_patients,
            "discharged": discharged_patients
        },
        "records": {
            "clinical_notes": total_notes,
            "lab_reports": total_lab_reports,
            "prescriptions": total_prescriptions,
            "documents": total_documents
        },
        "hospital_id": hospital_id
    }

@router.get("/patients/overview")
async def get_patients_overview(
    current_user: dict = Depends(require_role(["admin"]))
):
    """Get overview of all patients with summary"""
    db = get_database()
    hospital_id = current_user["hospital_id"]
    
    # Get all patients
    patients = await db.patients.find({"hospital_id": hospital_id}).to_list(length=1000)
    
    patient_overview = []
    
    for patient in patients:
        patient_id = patient["patient_id"]
        
        # Count records for each patient
        notes_count = await db.notes.count_documents({"patient_id": patient_id})
        labs_count = await db.lab_reports.count_documents({"patient_id": patient_id})
        prescriptions_count = await db.prescriptions.count_documents({"patient_id": patient_id})
        documents_count = await db.documents.count_documents({"patient_id": patient_id})
        
        # Check discharge status
        discharge = await db.discharge_reports.find_one({"patient_id": patient_id})
        
        patient_overview.append({
            "patient_id": patient_id,
            "name": patient.get("name"),
            "age": patient.get("age"),
            "gender": patient.get("gender"),
            "admission_date": patient.get("admission_date"),
            "diagnosis": patient.get("diagnosis"),
            "status": patient.get("status"),
            "records": {
                "notes": notes_count,
                "labs": labs_count,
                "prescriptions": prescriptions_count,
                "documents": documents_count
            },
            "has_discharge": discharge is not None
        })
    
    return {
        "patients": patient_overview,
        "total_count": len(patient_overview)
    }
