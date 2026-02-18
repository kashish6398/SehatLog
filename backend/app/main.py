from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import connect_db, close_db
from app.routes import auth, patients, notes, lab_reports, prescriptions, documents, discharge, admin

app = FastAPI(
    title="SehatLog API",
    description="AI-Powered Live Patient Documentation & Discharge System",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Event handlers
@app.on_event("startup")
async def startup_event():
    await connect_db()

@app.on_event("shutdown")
async def shutdown_event():
    await close_db()

# Health check
@app.get("/")
async def root():
    return {
        "message": "SehatLog API is running",
        "version": "1.0.0",
        "status": "healthy"
    }

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(patients.router, prefix="/api/patients", tags=["Patients"])
app.include_router(notes.router, prefix="/api/notes", tags=["Clinical Notes"])
app.include_router(lab_reports.router, prefix="/api/lab-reports", tags=["Lab Reports"])
app.include_router(prescriptions.router, prefix="/api/prescriptions", tags=["Prescriptions"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(discharge.router, prefix="/api/discharge", tags=["Discharge"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
