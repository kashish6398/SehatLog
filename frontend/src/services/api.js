import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password, role) =>
    api.post('/auth/login', { email, password, role }),
  
  signup: (email, password, name, role, hospital_id) =>
    api.post('/auth/signup', { email, password, name, role, hospital_id }),
  
  getHospitals: () =>
    api.get('/auth/hospitals'),
};

// Patient API
export const patientAPI = {
  getPatient: (patientId) =>
    api.get(`/patients/${patientId}`),
  
  getCompleteRecord: (patientId) =>
    api.get(`/patients/${patientId}/complete`),
  
  searchPatients: () =>
    api.get('/patients/search/by-hospital'),
};

// Notes API
export const notesAPI = {
  createNote: (patientId, content, category) =>
    api.post('/notes/', { patient_id: patientId, content, category }),
  
  getPatientNotes: (patientId) =>
    api.get(`/notes/patient/${patientId}`),
  
  getAISummary: (patientId) =>
    api.get(`/notes/patient/${patientId}/ai-summary`),
};

// Lab Reports API
export const labAPI = {
  createReport: (patientId, reportType, findings) =>
    api.post('/lab-reports/', { 
      patient_id: patientId, 
      report_type: reportType, 
      findings 
    }),
  
  getPatientReports: (patientId) =>
    api.get(`/lab-reports/patient/${patientId}`),
  
  getReport: (reportId) =>
    api.get(`/lab-reports/${reportId}`),
};

// Prescriptions API
export const prescriptionsAPI = {
  createPrescription: (patientId, medicineName, dosage, frequency, duration) =>
    api.post('/prescriptions/', {
      patient_id: patientId,
      medicine_name: medicineName,
      dosage,
      frequency,
      duration,
    }),
  
  getPatientPrescriptions: (patientId) =>
    api.get(`/prescriptions/patient/${patientId}`),
  
  deletePrescription: (prescriptionId) =>
    api.delete(`/prescriptions/${prescriptionId}`),
};

// Documents API
export const documentsAPI = {
  uploadDocument: (patientId, documentType, fileName) =>
    api.post('/documents/', {
      patient_id: patientId,
      document_type: documentType,
      file_name: fileName,
    }),
  
  getPatientDocuments: (patientId) =>
    api.get(`/documents/patient/${patientId}`),
  
  deleteDocument: (documentId) =>
    api.delete(`/documents/${documentId}`),
};

// Discharge API
export const dischargeAPI = {
  generateDraft: (patientId) =>
    api.get(`/discharge/patient/${patientId}/draft`),
  
  createDischarge: (patientId, dischargeData) =>
    api.post(`/discharge/patient/${patientId}`, dischargeData),
  
  getDischarge: (patientId) =>
    api.get(`/discharge/patient/${patientId}`),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () =>
    api.get('/admin/dashboard/stats'),
  
  getPatientsOverview: () =>
    api.get('/admin/patients/overview'),
};

export default api;
