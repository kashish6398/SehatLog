# SehatLog - AI-Powered Live Patient Documentation & Discharge System

A complete, production-ready healthcare web application featuring AI-assisted clinical documentation, real-time patient tracking, and intelligent discharge management.

## 🏥 Overview

SehatLog is a full-stack healthcare management system that streamlines hospital workflows from patient admission to discharge. The application uses AI to assist healthcare professionals in documentation, report analysis, and discharge preparation.

## ✨ Key Features

### 🤖 AI-Powered Features
- **AI Clinical Summary**: Automatically generates comprehensive patient summaries from clinical notes
- **AI Lab Report Tagging**: Intelligent auto-tagging of lab reports for quick identification
- **AI Discharge Draft**: Generates complete discharge summaries with document completeness checks
- **Missing Document Detection**: AI identifies missing required documents before discharge

### 👨‍⚕️ Doctor Dashboard
- Search patients by ID
- Add clinical notes (observations, diagnosis, treatment, progress)
- Prescribe medications with dosage, frequency, and duration
- View lab reports
- Real-time AI-generated clinical summaries

### 🔬 Lab Technician Dashboard
- Upload lab reports
- AI auto-tags reports (blood_test, imaging, abnormal, etc.)
- Associate reports with patients

### 👔 Admin Dashboard
- Complete patient overview with statistics
- View all patient records (notes, labs, prescriptions, documents)
- Generate AI discharge drafts
- Document completeness verification
- Patient discharge management

### 👤 Patient Dashboard
- View-only access to personal medical records
- Clinical notes history
- Lab reports and results
- Current prescriptions
- Uploaded documents
- Discharge information

## 🛠️ Technology Stack

### Backend
- **Framework**: Python FastAPI
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **AI Module**: Custom NLP-based clinical AI

### Frontend
- **Framework**: React 18 with Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Icons**: Lucide React

## 📁 Project Structure

```
SehatLog/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI application entry
│   │   ├── database.py             # MongoDB connection
│   │   ├── models/
│   │   │   └── schemas.py          # Pydantic models
│   │   ├── routes/
│   │   │   ├── auth.py             # Authentication routes
│   │   │   ├── patients.py         # Patient routes
│   │   │   ├── notes.py            # Clinical notes routes
│   │   │   ├── lab_reports.py      # Lab reports routes
│   │   │   ├── prescriptions.py    # Prescriptions routes
│   │   │   ├── documents.py        # Documents routes
│   │   │   ├── discharge.py        # Discharge routes
│   │   │   └── admin.py            # Admin routes
│   │   ├── auth/
│   │   │   └── jwt_handler.py      # JWT authentication
│   │   └── ai/
│   │       └── clinical_ai.py      # AI module
│   ├── seed_database.py            # Database seeding script
│   ├── requirements.txt            # Python dependencies
│   └── .env.example                # Environment variables template
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── RoleSelection.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── DoctorDashboard.jsx
│   │   │   ├── LabDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── PatientDashboard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Authentication context
│   │   ├── services/
│   │   │   └── api.js              # API service layer
│   │   ├── App.jsx                 # Main app component
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB 4.4+

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your MongoDB URL and secret key
```

5. **Seed the database**
```bash
python seed_database.py
```

6. **Run the backend server**
```bash
cd app
python main.py
```

Backend will run on `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Run the development server**
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 👥 Demo Credentials

After seeding the database, use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Doctor | doctor@citycare.com | doctor123 |
| Lab Technician | lab@citycare.com | lab123 |
| Admin | admin@citycare.com | admin123 |
| Patient | patient@email.com | patient123 |

**Sample Patient ID**: P1001

## 🔐 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Hospital-level data isolation
- Secure API endpoints with authorization checks

## 🤖 AI Module Details

### AI Clinical Summary
- Analyzes all clinical notes for a patient
- Extracts key diagnoses, observations, treatments, and progress
- Identifies medical terms and vital signs
- Generates human-readable summary with key findings

### AI Lab Report Tagging
- Pattern-based NLP analysis
- Auto-detects report types (blood_test, imaging, microbiology, etc.)
- Flags abnormal results
- Suggests follow-up actions

### AI Discharge Draft
- Compiles admission summary
- Summarizes clinical course
- Lists laboratory findings
- Includes medication list
- Provides follow-up instructions
- **⚠️ Always requires physician review**

### Document Completeness Check
- Verifies presence of required documents
- Calculates completeness percentage
- Identifies missing documents
- Prevents premature discharge

## 🎨 Design Features

- Modern, clean healthcare-grade UI
- Deep teal and indigo color scheme
- AI sections highlighted with special badges
- Responsive design for all devices
- Smooth animations and transitions
- Professional card-based layouts

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/hospitals` - List hospitals

### Patients
- `GET /api/patients/{patient_id}` - Get patient info
- `GET /api/patients/{patient_id}/complete` - Get complete record
- `GET /api/patients/search/by-hospital` - Search patients

### Clinical Notes
- `POST /api/notes/` - Create clinical note
- `GET /api/notes/patient/{patient_id}` - Get patient notes
- `GET /api/notes/patient/{patient_id}/ai-summary` - Get AI summary

### Lab Reports
- `POST /api/lab-reports/` - Upload lab report
- `GET /api/lab-reports/patient/{patient_id}` - Get patient reports

### Prescriptions
- `POST /api/prescriptions/` - Add prescription
- `GET /api/prescriptions/patient/{patient_id}` - Get prescriptions

### Discharge
- `GET /api/discharge/patient/{patient_id}/draft` - Generate AI draft
- `POST /api/discharge/patient/{patient_id}` - Create discharge report

### Admin
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/patients/overview` - Get patients overview

## ⚠️ Important Notes

### AI Disclaimer
All AI-generated content is for assistance only and MUST be reviewed by qualified healthcare professionals before clinical use. The AI does not diagnose, treat, or provide medical advice.

### Data Privacy
- Patient data is isolated by hospital
- No cross-hospital data access
- All API calls are authenticated
- Role-based permissions enforced

### Production Deployment
Before deploying to production:
1. Change SECRET_KEY in .env to a strong random string
2. Enable HTTPS/SSL
3. Set up proper MongoDB authentication
4. Configure CORS for your domain
5. Implement rate limiting
6. Add comprehensive logging
7. Set up monitoring and alerts

## 🧪 Sample Data

The seed script creates:
- 1 Hospital (CityCare Hospital)
- 4 Users (Doctor, Lab, Admin, Patient)
- 1 Patient (John Smith - P1001) with:
  - 4 Clinical notes
  - 4 Lab reports
  - 3 Prescriptions
  - 3 Documents

## 📝 License

This project is for educational and demonstration purposes.

## 🤝 Support

For issues or questions, please refer to the documentation or contact the development team.

---

**Built with ❤️ for Healthcare Excellence**
