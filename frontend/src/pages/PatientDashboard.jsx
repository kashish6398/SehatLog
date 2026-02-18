import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { patientAPI } from '../services/api';
import { 
  LogOut, 
  User, 
  FileText, 
  FlaskConical, 
  Pill, 
  FileCheck,
  Clock
} from 'lucide-react';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  console.log("Logged in user:", user);

//   useEffect(() => {
//   if (user?.user_id) {
//     fetchPatientData();
//   }
// }, [user]);


// const fetchPatientData = async () => {
//   const patientId = user?.user_id;

//   if (!patientId) {
//     console.error("No patient ID found");
//     return;
//   }

//   try {
//     const response = await patientAPI.getCompleteRecord(patientId);
//     setPatientData(response.data);
//   } catch (err) {
//     console.error('Failed to fetch patient data:', err);
//   } finally {
//     setLoading(false);
//   }
// };

useEffect(() => {
  if (!user?.patient_id) return;

  const fetchData = async () => {
    setLoading(true);

    try {
      const response = await patientAPI.getCompleteRecord(user.patient_id);
      setPatientData(response.data);
    } catch (err) {
      console.error("Failed to fetch patient data:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, [user?.patient_id]);


  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your medical records...</p>
        </div>
      </div>
    );
  }

  if (!patientData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="card max-w-md text-center">
          <p className="text-red-600">Failed to load patient data</p>
        </div>
      </div>
    );
  }

  const patient = patientData.patient;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Health Records</h1>
              <p className="text-gray-600">Welcome, {patient.name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Patient Info Card */}
        <div className="card mb-8 bg-gradient-to-br from-primary-50 to-white">
          <div className="flex items-start gap-4">
            <div className="p-4 bg-primary-100 rounded-full">
              <User className="w-8 h-8 text-primary-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{patient.name}</h2>
              <div className="grid md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Patient ID</p>
                  <p className="font-semibold">{patient.user_id}</p>
                </div>
                <div>
                  <p className="text-gray-600">Age / Gender</p>
                  <p className="font-semibold">{patient.age} / {patient.gender}</p>
                </div>
                <div>
                  <p className="text-gray-600">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    patient.status === 'admitted'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {patient.status}
                  </span>
                </div>
                <div>
                  <p className="text-gray-600">Admission Date</p>
                  <p className="font-semibold">
                    {new Date(patient.admission_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card text-center">
            <FileText className="w-10 h-10 text-primary-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{patientData.notes.length}</p>
            <p className="text-sm text-gray-600">Clinical Notes</p>
          </div>
          <div className="card text-center">
            <FlaskConical className="w-10 h-10 text-primary-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{patientData.lab_reports.length}</p>
            <p className="text-sm text-gray-600">Lab Reports</p>
          </div>
          <div className="card text-center">
            <Pill className="w-10 h-10 text-primary-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{patientData.prescriptions.length}</p>
            <p className="text-sm text-gray-600">Prescriptions</p>
          </div>
          <div className="card text-center">
            <FileCheck className="w-10 h-10 text-primary-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{patientData.documents.length}</p>
            <p className="text-sm text-gray-600">Documents</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="card">
          <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'notes'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Clinical Notes
            </button>
            <button
              onClick={() => setActiveTab('labs')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'labs'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Lab Reports
            </button>
            <button
              onClick={() => setActiveTab('prescriptions')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'prescriptions'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Prescriptions
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'documents'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Documents
            </button>
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Current Diagnosis</h3>
                <p className="text-gray-700">{patient.diagnosis || 'No diagnosis recorded'}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Recent Activity</h3>
                <div className="space-y-3">
                  {patientData.notes.slice(0, 2).map((note) => (
                    <div key={note.note_id} className="border-l-4 border-primary-500 pl-4 py-2">
                      <div className="flex items-center gap-2 mb-1">
                        <FileText className="w-4 h-4 text-primary-600" />
                        <span className="text-sm font-medium text-gray-900">Clinical Note Added</span>
                        <span className="text-xs text-gray-500 ml-auto">
                          {new Date(note.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{note.content.substring(0, 100)}...</p>
                    </div>
                  ))}
                  {patientData.lab_reports.slice(0, 1).map((report) => (
                    <div key={report.report_id} className="border-l-4 border-accent-500 pl-4 py-2">
                      <div className="flex items-center gap-2 mb-1">
                        <FlaskConical className="w-4 h-4 text-accent-600" />
                        <span className="text-sm font-medium text-gray-900">
                          {report.report_type}
                        </span>
                        <span className="text-xs text-gray-500 ml-auto">
                          {new Date(report.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{report.findings.substring(0, 80)}...</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Clinical Notes Tab */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              {patientData.notes.map((note) => (
                <div key={note.note_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="inline-block px-3 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded mb-2">
                        {note.category}
                      </span>
                      <p className="text-sm text-gray-600">Dr. {note.doctor_name}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      {new Date(note.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <p className="text-gray-700">{note.content}</p>
                </div>
              ))}
              {patientData.notes.length === 0 && (
                <p className="text-gray-500 text-center py-8">No clinical notes available</p>
              )}
            </div>
          )}

          {/* Lab Reports Tab */}
          {activeTab === 'labs' && (
            <div className="space-y-4">
              {patientData.lab_reports.map((report) => (
                <div key={report.report_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-lg text-gray-900">{report.report_type}</h4>
                      <p className="text-sm text-gray-600">Lab Technician: {report.uploaded_by}</p>
                    </div>
                    <p className="text-sm text-gray-500">
                      {new Date(report.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-gray-700 mb-3">{report.findings}</p>
                  {report.ai_tags && report.ai_tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {report.ai_tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 text-xs font-medium bg-accent-100 text-accent-700 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {patientData.lab_reports.length === 0 && (
                <p className="text-gray-500 text-center py-8">No lab reports available</p>
              )}
            </div>
          )}

          {/* Prescriptions Tab */}
          {activeTab === 'prescriptions' && (
            <div className="space-y-4">
              {patientData.prescriptions.map((rx) => (
                <div key={rx.prescription_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-lg text-gray-900">{rx.medicine_name}</h4>
                      <p className="text-sm text-gray-600">Prescribed by {rx.doctor_name}</p>
                    </div>
                    <p className="text-sm text-gray-500">
                      {new Date(rx.prescribed_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Dosage</p>
                      <p className="font-semibold">{rx.dosage}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Frequency</p>
                      <p className="font-semibold">{rx.frequency}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Duration</p>
                      <p className="font-semibold">{rx.duration}</p>
                    </div>
                  </div>
                </div>
              ))}
              {patientData.prescriptions.length === 0 && (
                <p className="text-gray-500 text-center py-8">No prescriptions available</p>
              )}
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="grid md:grid-cols-2 gap-4">
              {patientData.documents.map((doc) => (
                <div key={doc.document_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary-100 rounded">
                      <FileCheck className="w-6 h-6 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-gray-600 uppercase mb-1">
                        {doc.document_type.replace('_', ' ')}
                      </p>
                      <p className="font-semibold text-gray-900">{doc.file_name}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        Uploaded on {new Date(doc.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {patientData.documents.length === 0 && (
                <div className="col-span-2">
                  <p className="text-gray-500 text-center py-8">No documents uploaded</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Discharge Info */}
        {patientData.discharge && (
          <div className="card mt-8 border-2 border-green-200 bg-green-50">
            <div className="flex items-start gap-3">
              <FileCheck className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-green-900 mb-2">Discharge Summary Available</h3>
                <p className="text-green-800 text-sm">
                  Your discharge summary has been prepared. Please contact the hospital 
                  administration for the complete discharge report.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
