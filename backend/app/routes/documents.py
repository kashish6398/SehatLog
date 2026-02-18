from fastapi import APIRouter, HTTPException, status, Depends
from app.auth.jwt_handler import get_current_user, require_role
from app.models.schemas import DocumentUploadRequest
from app.database import get_database
from datetime import datetime
import uuid

router = APIRouter()

@router.post("/")
async def upload_document(
    request: DocumentUploadRequest,
    current_user: dict = Depends(require_role(["admin", "doctor"]))
):
    """Upload patient document"""
    db = get_database()
    patients_collection = db.patients
    documents_collection = db.documents
    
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
    
    # Create document record
    document_id = f"D{uuid.uuid4().hex[:8].upper()}"
    
    new_document = {
        "document_id": document_id,
        "patient_id": request.patient_id,
        "hospital_id": current_user["hospital_id"],
        "document_type": request.document_type,
        "file_name": request.file_name,
        "uploaded_by": current_user["name"],
        "uploaded_at": datetime.utcnow()
    }
    
    await documents_collection.insert_one(new_document)
    
    new_document.pop("_id", None)
    
    return {
        "message": "Document uploaded successfully",
        "document": new_document
    }

@router.get("/patient/{patient_id}")
async def get_patient_documents(
    patient_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all documents for a patient"""
    db = get_database()
    patients_collection = db.patients
    documents_collection = db.documents
    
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
    
    # Get documents
    documents = await documents_collection.find({"patient_id": patient_id}).sort("uploaded_at", -1).to_list(length=1000)
    
    for doc in documents:
        doc.pop("_id", None)
    
    return {
        "documents": documents,
        "count": len(documents)
    }

@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    current_user: dict = Depends(require_role(["admin"]))
):
    """Delete document - Admin only"""
    db = get_database()
    documents_collection = db.documents
    
    document = await documents_collection.find_one({"document_id": document_id})
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Verify hospital match
    if document["hospital_id"] != current_user["hospital_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    await documents_collection.delete_one({"document_id": document_id})
    
    return {"message": "Document deleted successfully"}
