"""
Database Seed Script for SehatLog
Creates sample data for testing
"""

from pymongo import MongoClient
from passlib.context import CryptContext
from datetime import datetime, timedelta
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

MONGO_URL = "mongodb://localhost:27017"
DATABASE_NAME = "sehatlog"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def seed_database():
    """Seed database with sample data"""
    
    client = MongoClient(MONGO_URL)
    db = client[DATABASE_NAME]
    
    print("🌱 Seeding database...")
    
    # Clear existing data
    print("   Clearing existing collections...")
    db.hospitals.delete_many({})
    db.users.delete_many({})
    db.patients.delete_many({})
    db.notes.delete_many({})
    db.lab_reports.delete_many({})
    db.prescriptions.delete_many({})
    db.documents.delete_many({})
    db.discharge_reports.delete_many({})
    
    # Insert Hospital
    print("   Creating hospital...")
    hospital = {
        "hospital_id": "H001",
        "name": "CityCare Hospital",
        "address": "123 Medical Plaza, Healthcare District, Metro City",
        "contact": "+1-555-0100"
    }
    db.hospitals.insert_one(hospital)
    
    # Insert Users
    print("   Creating users...")
    users = [
        {
            "user_id": "U001",
            "email": "doctor@citycare.com",
            "password": get_password_hash("doctor123"),
            "role": "doctor",
            "name": "Dr. Sarah Johnson",
            "hospital_id": "H001",
            "created_at": datetime.utcnow()
        },
        {
            "user_id": "U002",
            "email": "lab@citycare.com",
            "password": get_password_hash("lab123"),
            "role": "lab",
            "name": "Mike Chen",
            "hospital_id": "H001",
            "created_at": datetime.utcnow()
        },
        {
            "user_id": "U003",
            "email": "admin@citycare.com",
            "password": get_password_hash("admin123"),
            "role": "admin",
            "name": "Admin Rodriguez",
            "hospital_id": "H001",
            "created_at": datetime.utcnow()
        },
        {
            "user_id": "U004",
            "email": "patient@email.com",
            "password": get_password_hash("patient123"),
            "role": "patient",
            "name": "John Smith",
            "hospital_id": "H001",
            "created_at": datetime.utcnow()
        }
    ]
    db.users.insert_many(users)
    
    # Insert Patient
    print("   Creating patient record...")
    admission_date = datetime.utcnow() - timedelta(days=5)
    patient = {
        "patient_id": "P1001",
        "hospital_id": "H001",
        "name": "John Smith",
        "age": 45,
        "gender": "Male",
        "contact": "+1-555-0150",
        "address": "456 Oak Street, Metro City, MC 12345",
        "admission_date": admission_date,
        "diagnosis": "Pneumonia with respiratory complications",
        "status": "admitted"
    }
    db.patients.insert_one(patient)
    
    # Insert Clinical Notes
    print("   Creating clinical notes...")
    notes = [
        {
            "note_id": "N001",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "doctor_id": "U001",
            "doctor_name": "Dr. Sarah Johnson",
            "content": "Patient admitted with fever (102°F), persistent cough, and difficulty breathing. Chest X-ray shows infiltrates consistent with pneumonia. Started on IV antibiotics (Ceftriaxone 1g) and oxygen therapy.",
            "category": "diagnosis",
            "timestamp": admission_date
        },
        {
            "note_id": "N002",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "doctor_id": "U001",
            "doctor_name": "Dr. Sarah Johnson",
            "content": "Day 2: Patient shows mild improvement. Fever reduced to 99.8°F. Oxygen saturation stable at 94% on 2L O2. Continues to have productive cough. Breath sounds improving bilaterally.",
            "category": "progress",
            "timestamp": admission_date + timedelta(days=1)
        },
        {
            "note_id": "N003",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "doctor_id": "U001",
            "doctor_name": "Dr. Sarah Johnson",
            "content": "Day 3: Significant improvement noted. Temperature normal (98.6°F). Patient ambulating without difficulty. Appetite improving. Plan to continue antibiotics for full course and consider discharge in 2 days.",
            "category": "progress",
            "timestamp": admission_date + timedelta(days=2)
        },
        {
            "note_id": "N004",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "doctor_id": "U001",
            "doctor_name": "Dr. Sarah Johnson",
            "content": "Day 5: Patient stable and ready for discharge. Completed 5 days of IV antibiotics. Will transition to oral antibiotics (Amoxicillin-Clavulanate). Follow-up chest X-ray shows resolution of infiltrates. Discharge planning initiated.",
            "category": "treatment",
            "timestamp": admission_date + timedelta(days=4)
        }
    ]
    db.notes.insert_many(notes)
    
    # Insert Lab Reports
    print("   Creating lab reports...")
    lab_reports = [
        {
            "report_id": "L001",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "lab_technician_id": "U002",
            "uploaded_by": "Mike Chen",
            "report_type": "Complete Blood Count (CBC)",
            "findings": "WBC: 15,000/μL (elevated, indicating infection), Hemoglobin: 13.5 g/dL (normal), Platelets: 250,000/μL (normal). Differential shows neutrophilia.",
            "ai_tags": ["blood_test", "abnormal", "requires_attention"],
            "timestamp": admission_date
        },
        {
            "report_id": "L002",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "lab_technician_id": "U002",
            "uploaded_by": "Mike Chen",
            "report_type": "Chest X-Ray",
            "findings": "PA and lateral views show right lower lobe infiltrate consistent with pneumonia. No pleural effusion. Heart size normal.",
            "ai_tags": ["imaging", "abnormal", "requires_attention"],
            "timestamp": admission_date
        },
        {
            "report_id": "L003",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "lab_technician_id": "U002",
            "uploaded_by": "Mike Chen",
            "report_type": "Blood Culture",
            "findings": "Blood culture positive for Streptococcus pneumoniae. Organism sensitive to Ceftriaxone and Penicillin.",
            "ai_tags": ["microbiology", "abnormal", "requires_attention"],
            "timestamp": admission_date + timedelta(days=1)
        },
        {
            "report_id": "L004",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "lab_technician_id": "U002",
            "uploaded_by": "Mike Chen",
            "report_type": "Follow-up Chest X-Ray",
            "findings": "Significant improvement. Near complete resolution of right lower lobe infiltrate. Clear lung fields bilaterally.",
            "ai_tags": ["imaging", "normal"],
            "timestamp": admission_date + timedelta(days=4)
        }
    ]
    db.lab_reports.insert_many(lab_reports)
    
    # Insert Prescriptions
    print("   Creating prescriptions...")
    prescriptions = [
        {
            "prescription_id": "P001",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "doctor_id": "U001",
            "doctor_name": "Dr. Sarah Johnson",
            "medicine_name": "Amoxicillin-Clavulanate 875mg",
            "dosage": "875mg-125mg",
            "frequency": "Twice daily",
            "duration": "7 days",
            "prescribed_at": admission_date + timedelta(days=4)
        },
        {
            "prescription_id": "P002",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "doctor_id": "U001",
            "doctor_name": "Dr. Sarah Johnson",
            "medicine_name": "Albuterol Inhaler",
            "dosage": "2 puffs",
            "frequency": "Every 4-6 hours as needed",
            "duration": "30 days",
            "prescribed_at": admission_date + timedelta(days=4)
        },
        {
            "prescription_id": "P003",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "doctor_id": "U001",
            "doctor_name": "Dr. Sarah Johnson",
            "medicine_name": "Ibuprofen 400mg",
            "dosage": "400mg",
            "frequency": "Three times daily with food",
            "duration": "5 days",
            "prescribed_at": admission_date + timedelta(days=4)
        }
    ]
    db.prescriptions.insert_many(prescriptions)
    
    # Insert Documents
    print("   Creating documents...")
    documents = [
        {
            "document_id": "D001",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "document_type": "insurance",
            "file_name": "insurance_card_bluecross.pdf",
            "uploaded_by": "Admin Rodriguez",
            "uploaded_at": admission_date
        },
        {
            "document_id": "D002",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "document_type": "id_proof",
            "file_name": "drivers_license_johnsmith.pdf",
            "uploaded_by": "Admin Rodriguez",
            "uploaded_at": admission_date
        },
        {
            "document_id": "D003",
            "patient_id": "P1001",
            "hospital_id": "H001",
            "document_type": "consent",
            "file_name": "treatment_consent_signed.pdf",
            "uploaded_by": "Admin Rodriguez",
            "uploaded_at": admission_date
        }
    ]
    db.documents.insert_many(documents)
    
    print("✅ Database seeded successfully!")
    print("\n📋 Sample Credentials:")
    print("   Doctor:  doctor@citycare.com / doctor123")
    print("   Lab:     lab@citycare.com / lab123")
    print("   Admin:   admin@citycare.com / admin123")
    print("   Patient: patient@email.com / patient123")
    print("\n🏥 Hospital: CityCare Hospital (H001)")
    print("👤 Sample Patient: John Smith (P1001)")
    
    client.close()

if __name__ == "__main__":
    seed_database()
