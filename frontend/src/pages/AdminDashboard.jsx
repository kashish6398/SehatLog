import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI, patientAPI, dischargeAPI } from '../services/api';
import { 
  LogOut, 
  Users, 
  FileText, 
  Bot, 
  CheckCircle,
  XCircle,
  Search,
  Eye
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [dischargeDraft, setDischargeDraft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, patientsRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        adminAPI.getPatientsOverview()
      ]);
      
      setStats(statsRes.data);
      setPatients(patientsRes.data.patients);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const viewPatientDetails = async (patientId) => {
    setLoading(true);
    try {
      const response = await patientAPI.getCompleteRecord(patientId);
      setSelectedPatient(response.data);
      setActiveTab('patient-details');
    } catch (err) {
      alert('Failed to fetch patient details');
    } finally {
      setLoading(false);
    }
  };

  const generateDischargeDraft = async (patientId) => {
    setLoading(true);
    try {
      const response = await dischargeAPI.generateDraft(patientId);
      setDischargeDraft(response.data);
      setActiveTab('discharge');
    } catch (err) {
      alert('Failed to generate discharge draft');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Welcome, {user?.name}</p>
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
        {/* Stats Cards */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
              <Users className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90">Total Patients</p>
              <p className="text-3xl font-bold">{stats.patients.total}</p>
            </div>
            <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
              <CheckCircle className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90">Admitted</p>
              <p className="text-3xl font-bold">{stats.patients.admitted}</p>
            </div>
            <div className="card bg-gradient-to-br from-gray-500 to-gray-600 text-white">
              <XCircle className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90">Discharged</p>
              <p className="text-3xl font-bold">{stats.patients.discharged}</p>
            </div>
            <div className="card bg-gradient-to-br from-accent-500 to-accent-600 text-white">
              <FileText className="w-10 h-10 mb-3 opacity-80" />
              <p className="text-sm opacity-90">Total Records</p>
              <p className="text-3xl font-bold">
                {stats.records.clinical_notes + stats.records.lab_reports}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="card">
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Patient Overview
            </button>
            <button
              onClick={() => setActiveTab('patient-details')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                activeTab === 'patient-details'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
              disabled={!selectedPatient}
            >
              Patient Details
            </button>
            <button
              onClick={() => setActiveTab('discharge')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                activeTab === 'discharge'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
              disabled={!dischargeDraft}
            >
              Discharge Draft
            </button>
          </div>

          {/* Patient Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">All Patients</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Patient ID
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Age/Gender
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Records
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {patients.map((patient) => (
                      <tr key={patient.patient_id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {patient.patient_id}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {patient.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {patient.age} / {patient.gender}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                            patient.status === 'admitted'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {patient.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          N: {patient.records.notes} | L: {patient.records.labs} | 
                          P: {patient.records.prescriptions}
                        </td>
                        <td className="px-4 py-3 text-sm space-x-2">
                          <button
                            onClick={() => viewPatientDetails(patient.patient_id)}
                            className="text-primary-600 hover:text-primary-700 font-medium"
                          >
                            View
                          </button>
                          {patient.status === 'admitted' && (
                            <button
                              onClick={() => generateDischargeDraft(patient.patient_id)}
                              className="text-accent-600 hover:text-accent-700 font-medium"
                            >
                              Discharge
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Patient Details Tab */}
          {activeTab === 'patient-details' && selectedPatient && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {selectedPatient.patient.name} ({selectedPatient.patient.patient_id})
                </h3>
              </div>

              {/* Clinical Notes */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Clinical Notes ({selectedPatient.notes.length})</h4>
                <div className="space-y-3">
                  {selectedPatient.notes.slice(0, 3).map((note) => (
                    <div key={note.note_id} className="border border-gray-200 rounded-lg p-3 text-sm">
                      <div className="flex justify-between mb-2">
                        <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs">
                          {note.category}
                        </span>
                        <span className="text-gray-500 text-xs">
                          {new Date(note.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{note.content.substring(0, 150)}...</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lab Reports */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">
                  Lab Reports ({selectedPatient.lab_reports.length})
                </h4>
                <div className="space-y-3">
                  {selectedPatient.lab_reports.slice(0, 2).map((report) => (
                    <div key={report.report_id} className="border border-gray-200 rounded-lg p-3 text-sm">
                      <div className="flex justify-between mb-2">
                        <span className="font-medium">{report.report_type}</span>
                        <span className="text-gray-500 text-xs">
                          {new Date(report.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{report.findings.substring(0, 100)}...</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prescriptions */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">
                  Prescriptions ({selectedPatient.prescriptions.length})
                </h4>
                <div className="grid md:grid-cols-2 gap-3">
                  {selectedPatient.prescriptions.map((rx) => (
                    <div key={rx.prescription_id} className="border border-gray-200 rounded-lg p-3 text-sm">
                      <p className="font-medium">{rx.medicine_name}</p>
                      <p className="text-gray-600 text-xs">
                        {rx.dosage} | {rx.frequency} | {rx.duration}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documents */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">
                  Documents ({selectedPatient.documents.length})
                </h4>
                <div className="grid md:grid-cols-3 gap-3">
                  {selectedPatient.documents.map((doc) => (
                    <div key={doc.document_id} className="border border-gray-200 rounded-lg p-3 text-sm">
                      <p className="font-medium text-xs text-gray-600 uppercase">{doc.document_type}</p>
                      <p className="text-gray-900 text-xs mt-1">{doc.file_name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Discharge Draft Tab */}
          {activeTab === 'discharge' && dischargeDraft && (
            <div>
              <div className="mb-6 ai-glow rounded-lg p-4 bg-gradient-to-r from-accent-50 to-purple-50">
                <div className="flex items-center gap-3 mb-3">
                  <Bot className="w-6 h-6 text-accent-600" />
                  <h3 className="text-xl font-bold text-gray-900">AI-Generated Discharge Draft</h3>
                </div>
                <p className="text-sm text-accent-800 font-medium">
                  {dischargeDraft.discharge_draft.disclaimer}
                </p>
              </div>

              {/* Document Completeness Check */}
              <div className="card mb-6 border-2 border-accent-200">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Bot className="w-5 h-5 text-accent-600" />
                  AI Document Check
                </h4>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Completeness Score</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-primary-500 to-accent-500 h-3 rounded-full"
                          style={{ width: `${dischargeDraft.document_check.completeness_percentage}%` }}
                        />
                      </div>
                      <span className="font-bold text-lg">
                        {dischargeDraft.document_check.completeness_percentage}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      dischargeDraft.document_check.ready_for_discharge
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {dischargeDraft.document_check.ready_for_discharge
                        ? '✓ Ready for Discharge'
                        : '⚠ Missing Documents'}
                    </span>
                  </div>
                </div>

                {dischargeDraft.document_check.missing_documents.length > 0 && (
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="font-medium text-yellow-900 mb-2">Missing Documents:</p>
                    <ul className="list-disc list-inside text-sm text-yellow-800">
                      {dischargeDraft.document_check.missing_documents.map((doc, idx) => (
                        <li key={idx}>{doc}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Discharge Summary */}
              <div className="space-y-4">
                <div className="card">
                  <h4 className="font-semibold text-gray-900 mb-2">Admission Summary</h4>
                  <p className="text-gray-700">{dischargeDraft.discharge_draft.admission_summary}</p>
                </div>

                <div className="card">
                  <h4 className="font-semibold text-gray-900 mb-2">Clinical Course</h4>
                  <p className="text-gray-700">{dischargeDraft.discharge_draft.clinical_course}</p>
                </div>

                {dischargeDraft.discharge_draft.key_findings.length > 0 && (
                  <div className="card">
                    <h4 className="font-semibold text-gray-900 mb-2">Key Findings</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {dischargeDraft.discharge_draft.key_findings.map((finding, idx) => (
                        <li key={idx} className="text-gray-700">{finding}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="card">
                  <h4 className="font-semibold text-gray-900 mb-2">Laboratory Findings</h4>
                  <p className="text-gray-700">{dischargeDraft.discharge_draft.laboratory_findings}</p>
                </div>

                <div className="card">
                  <h4 className="font-semibold text-gray-900 mb-2">Medications at Discharge</h4>
                  <p className="text-gray-700">{dischargeDraft.discharge_draft.medications_at_discharge}</p>
                </div>

                <div className="card">
                  <h4 className="font-semibold text-gray-900 mb-2">Follow-up Instructions</h4>
                  <p className="text-gray-700">{dischargeDraft.discharge_draft.follow_up_instructions}</p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> This is an AI-generated draft. Please review all information carefully 
                  and make necessary edits before finalizing the discharge. All AI-generated content must be 
                  verified by a qualified healthcare professional.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
