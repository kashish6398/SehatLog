from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    DOCTOR = "doctor"
    LAB = "lab"
    ADMIN = "admin"
    PATIENT = "patient"

class User(BaseModel):
    user_id: str
    email: EmailStr
    password: str
    role: UserRole
    name: str
    hospital_id: str
    created_at: Optional[datetime] = None

class UserResponse(BaseModel):
    user_id: str
    email: str
    role: str
    name: str
    hospital_id: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: UserRole

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: UserRole
    hospital_id: str

class Hospital(BaseModel):
    hospital_id: str
    name: str
    address: str
    contact: str

class Patient(BaseModel):
    patient_id: str
    hospital_id: str
    name: str
    age: int
    gender: str
    contact: str
    address: str
    admission_date: datetime
    diagnosis: Optional[str] = None
    status: str = "admitted"  # admitted, discharged

class ClinicalNote(BaseModel):
    note_id: str
    patient_id: str
    hospital_id: str
    doctor_id: str
    doctor_name: str
    content: str
    timestamp: datetime
    category: str  # observation, diagnosis, treatment, progress

class LabReport(BaseModel):
    report_id: str
    patient_id: str
    hospital_id: str
    lab_technician_id: str
    report_type: str
    findings: str
    uploaded_by: str
    timestamp: datetime
    ai_tags: Optional[List[str]] = []

class Prescription(BaseModel):
    prescription_id: str
    patient_id: str
    hospital_id: str
    doctor_id: str
    medicine_name: str
    dosage: str
    frequency: str
    duration: str
    prescribed_at: datetime

class Document(BaseModel):
    document_id: str
    patient_id: str
    hospital_id: str
    document_type: str  # insurance, consent, id_proof, medical_history
    file_name: str
    uploaded_by: str
    uploaded_at: datetime

class DischargeReport(BaseModel):
    discharge_id: str
    patient_id: str
    hospital_id: str
    admission_date: datetime
    discharge_date: datetime
    diagnosis: str
    treatment_summary: str
    prescriptions: List[dict]
    follow_up: str
    ai_generated: bool
    reviewed_by: Optional[str] = None
    created_at: datetime

class AIClinicalSummary(BaseModel):
    patient_id: str
    summary: str
    key_findings: List[str]
    generated_at: datetime

class NoteCreateRequest(BaseModel):
    patient_id: str
    content: str
    category: str

class LabReportCreateRequest(BaseModel):
    patient_id: str
    report_type: str
    findings: str

class PrescriptionCreateRequest(BaseModel):
    patient_id: str
    medicine_name: str
    dosage: str
    frequency: str
    duration: str

class DocumentUploadRequest(BaseModel):
    patient_id: str
    document_type: str
    file_name: str
