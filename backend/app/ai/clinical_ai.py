"""
AI Module for SehatLog
Provides AI-assisted clinical documentation features
NOTE: All AI outputs require human review and verification
"""

from typing import List, Dict
from datetime import datetime
import re

def generate_clinical_summary(notes: List[Dict]) -> Dict:
    """
    Generate AI-assisted clinical summary from patient notes
    
    DISCLAIMER: This is an AI-assisted tool. All outputs must be reviewed
    by qualified healthcare professionals before clinical use.
    
    Args:
        notes: List of clinical notes with content, category, timestamp
        
    Returns:
        Dictionary with summary and key findings
    """
    if not notes:
        return {
            "summary": "No clinical notes available for summary generation.",
            "key_findings": [],
            "generated_at": datetime.utcnow().isoformat(),
            "disclaimer": "AI-assisted summary. Human review required."
        }
    
    # Sort notes by timestamp
    sorted_notes = sorted(notes, key=lambda x: x.get('timestamp', ''))
    
    # Extract key information
    diagnoses = []
    observations = []
    treatments = []
    progress_notes = []
    
    for note in sorted_notes:
        content = note.get('content', '').lower()
        category = note.get('category', '').lower()
        
        if category == 'diagnosis' or 'diagnosis:' in content or 'diagnosed with' in content:
            diagnoses.append(note.get('content', ''))
        elif category == 'observation' or 'observed' in content or 'patient shows' in content:
            observations.append(note.get('content', ''))
        elif category == 'treatment' or 'treatment:' in content or 'administered' in content:
            treatments.append(note.get('content', ''))
        elif category == 'progress':
            progress_notes.append(note.get('content', ''))
    
    # Generate summary sections
    summary_parts = []
    
    if diagnoses:
        summary_parts.append(f"DIAGNOSIS: {diagnoses[-1][:200]}")  # Latest diagnosis
    
    if observations:
        summary_parts.append(f"KEY OBSERVATIONS: {' | '.join([obs[:100] for obs in observations[-3:]])}")
    
    if treatments:
        summary_parts.append(f"TREATMENT APPROACH: {' | '.join([treat[:100] for treat in treatments[-3:]])}")
    
    if progress_notes:
        summary_parts.append(f"PROGRESS: {progress_notes[-1][:150]}")
    
    # Generate key findings
    key_findings = []
    
    # Extract medical terms (simplified pattern matching)
    all_content = ' '.join([note.get('content', '') for note in sorted_notes])
    
    # Common medical indicators
    patterns = {
        'symptoms': r'(fever|pain|cough|nausea|vomiting|headache|fatigue|weakness)',
        'vital_signs': r'(BP|blood pressure|temperature|pulse|heart rate|respiratory rate)',
        'conditions': r'(infection|inflammation|fracture|hypertension|diabetes|pneumonia)',
        'procedures': r'(surgery|operation|intubation|catheter|IV|injection|suture)'
    }
    
    for category, pattern in patterns.items():
        matches = re.findall(pattern, all_content.lower())
        if matches:
            unique_matches = list(set(matches))[:3]
            key_findings.append(f"{category.capitalize()}: {', '.join(unique_matches)}")
    
    summary = ' | '.join(summary_parts) if summary_parts else "Patient under observation. Multiple clinical notes recorded."
    
    return {
        "summary": summary[:500],  # Limit summary length
        "key_findings": key_findings[:5],  # Top 5 findings
        "total_notes": len(notes),
        "latest_note_date": sorted_notes[-1].get('timestamp', '') if sorted_notes else None,
        "generated_at": datetime.utcnow().isoformat(),
        "disclaimer": "⚠️ AI-assisted summary. Human review required before clinical use."
    }


def generate_discharge_draft(patient_data: Dict) -> Dict:
    """
    Generate AI-assisted discharge summary draft
    
    DISCLAIMER: This is a draft only. Must be reviewed and approved by
    attending physician before official discharge.
    
    Args:
        patient_data: Complete patient record with notes, labs, prescriptions
        
    Returns:
        Discharge summary draft
    """
    patient = patient_data.get('patient', {})
    notes = patient_data.get('notes', [])
    labs = patient_data.get('lab_reports', [])
    prescriptions = patient_data.get('prescriptions', [])
    
    # Generate sections
    admission_summary = f"Patient {patient.get('name', 'Unknown')} (Age: {patient.get('age', 'N/A')}, Gender: {patient.get('gender', 'N/A')}) was admitted on {patient.get('admission_date', 'N/A')}."
    
    # Clinical course - use latest notes
    clinical_notes_summary = generate_clinical_summary(notes)
    
    # Lab findings
    lab_summary = "Laboratory investigations completed." if labs else "No laboratory reports available."
    if labs:
        recent_labs = labs[-3:]  # Last 3 reports
        lab_types = [lab.get('report_type', '') for lab in recent_labs]
        lab_summary = f"Laboratory tests performed: {', '.join(lab_types)}."
    
    # Medications at discharge
    medication_summary = "No medications prescribed." if not prescriptions else f"{len(prescriptions)} medication(s) prescribed."
    
    # Follow-up recommendation
    follow_up = "Patient advised to follow up with primary care physician within 1-2 weeks. Return to emergency if symptoms worsen."
    
    discharge_draft = {
        "admission_summary": admission_summary,
        "clinical_course": clinical_notes_summary.get('summary', ''),
        "key_findings": clinical_notes_summary.get('key_findings', []),
        "laboratory_findings": lab_summary,
        "medications_at_discharge": medication_summary,
        "follow_up_instructions": follow_up,
        "generated_at": datetime.utcnow().isoformat(),
        "disclaimer": "⚠️ AI-GENERATED DRAFT - Must be reviewed and approved by attending physician",
        "status": "DRAFT - PENDING PHYSICIAN REVIEW"
    }
    
    return discharge_draft


def check_missing_documents(patient_record: Dict) -> Dict:
    """
    AI-assisted check for missing required documents
    
    Args:
        patient_record: Patient record with documents
        
    Returns:
        Analysis of missing documents
    """
    required_documents = {
        'insurance': 'Insurance Card/Policy',
        'id_proof': 'Government ID Proof',
        'consent': 'Treatment Consent Form',
        'medical_history': 'Previous Medical History'
    }
    
    existing_docs = patient_record.get('documents', [])
    existing_types = [doc.get('document_type', '') for doc in existing_docs]
    
    missing = []
    present = []
    
    for doc_type, doc_name in required_documents.items():
        if doc_type in existing_types:
            present.append(doc_name)
        else:
            missing.append(doc_name)
    
    completeness_score = (len(present) / len(required_documents)) * 100
    
    return {
        "missing_documents": missing,
        "present_documents": present,
        "completeness_percentage": round(completeness_score, 1),
        "ready_for_discharge": len(missing) == 0,
        "recommendation": "All documents complete" if not missing else f"Please upload: {', '.join(missing)}",
        "checked_at": datetime.utcnow().isoformat(),
        "disclaimer": "AI-assisted check. Verify manually before discharge."
    }


def auto_tag_lab_report(report_text: str) -> List[str]:
    """
    Auto-tag lab report using simple NLP
    
    Args:
        report_text: Lab report content
        
    Returns:
        List of relevant tags
    """
    tags = []
    report_lower = report_text.lower()
    
    # Define tag patterns
    tag_patterns = {
        'blood_test': ['blood', 'hemoglobin', 'wbc', 'rbc', 'platelet', 'hematology'],
        'urine_test': ['urine', 'urinalysis', 'uric acid'],
        'imaging': ['x-ray', 'ct scan', 'mri', 'ultrasound', 'radiolog'],
        'biochemistry': ['glucose', 'cholesterol', 'creatinine', 'bilirubin', 'enzyme'],
        'microbiology': ['culture', 'bacteria', 'infection', 'pathogen', 'antibiotic'],
        'abnormal': ['elevated', 'high', 'low', 'abnormal', 'critical', 'positive'],
        'normal': ['normal', 'within range', 'negative', 'stable']
    }
    
    for tag, keywords in tag_patterns.items():
        if any(keyword in report_lower for keyword in keywords):
            tags.append(tag)
    
    # Detect specific values
    if 'positive' in report_lower:
        tags.append('requires_attention')
    
    if not tags:
        tags.append('general_report')
    
    return list(set(tags))[:5]  # Return unique tags, max 5
