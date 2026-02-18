from fastapi import APIRouter, HTTPException, status, Depends
from app.auth.jwt_handler import get_current_user, require_role
from app.models.schemas import LabReportCreateRequest
from app.database import get_database
from app.ai.clinical_ai import auto_tag_lab_report
from datetime import datetime
import uuid

router = APIRouter()

@router.post("/")
async def create_lab_report(
    request: LabReportCreateRequest,
    current_user: dict = Depends(require_role(["lab"]))
):
    """Create lab report - Lab technician only"""
    db = get_database()
    patients_collection = db.patients
    lab_reports_collection = db.lab_reports
    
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
    
    # Generate AI tags
    ai_tags = auto_tag_lab_report(request.findings)
    
    # Create report
    report_id = f"L{uuid.uuid4().hex[:8].upper()}"
    
    new_report = {
        "report_id": report_id,
        "patient_id": request.patient_id,
        "hospital_id": current_user["hospital_id"],
        "lab_technician_id": current_user["user_id"],
        "uploaded_by": current_user["name"],
        "report_type": request.report_type,
        "findings": request.findings,
        "ai_tags": ai_tags,
        "timestamp": datetime.utcnow()
    }
    
    await lab_reports_collection.insert_one(new_report)
    
    new_report.pop("_id", None)
    
    return {
        "message": "Lab report uploaded successfully",
        "report": new_report,
        "ai_tags": ai_tags
    }

@router.get("/patient/{patient_id}")
async def get_patient_lab_reports(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all lab reports for a patient"""
    db = get_database()
    patients_collection = db.patients
    lab_reports_collection = db.lab_reports
    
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
    
    # Get reports
    reports = await lab_reports_collection.find({"patient_id": patient_id}).sort("timestamp", -1).to_list(length=1000)
    
    for report in reports:
        report.pop("_id", None)
    
    return {
        "lab_reports": reports,
        "count": len(reports)
    }

@router.get("/{report_id}")
async def get_lab_report(
    report_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get specific lab report"""
    db = get_database()
    lab_reports_collection = db.lab_reports
    
    report = await lab_reports_collection.find_one({"report_id": report_id})
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lab report not found"
        )
    
    # Verify hospital match
    if report["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    report.pop("_id", None)
    
    return {"report": report}
