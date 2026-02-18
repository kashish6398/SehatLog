import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { patientAPI, labAPI } from '../services/api';
import { LogOut, Search, FlaskConical, Bot, Plus } from 'lucide-react';

const LabDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [patientId, setPatientId] = useState('');
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [reportForm, setReportForm] = useState({
    report_type: '',
    findings: ''
  });

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const searchPatient = async () => {
    if (!patientId.trim()) {
      setError('Please enter a patient ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await patientAPI.getPatient(patientId);
      setPatient(response.data.patient);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch patient');
      setPatient(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!patient) return;

    try {
      const response = await labAPI.createReport(
        patientId,
        reportForm.report_type,
        reportForm.findings
      );

      alert(`Report uploaded successfully!\nAI Tags: ${response.data.ai_tags.join(', ')}`);
      
      setReportForm({ report_type: '', findings: '' });
    } catch (err) {
      alert('Failed to upload report: ' + (err.response?.data?.detail || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Lab Dashboard</h1>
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
        {/* Patient Search */}
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Patient Lookup</h2>
          <div className="flex gap-4">
            <input
              type="text"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="Enter Patient ID (e.g., P1001)"
              className="input-field flex-1"
              onKeyPress={(e) => e.key === 'Enter' && searchPatient()}
            />
            <button
              onClick={searchPatient}
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {error && (
            <p className="mt-4 text-red-600 text-sm">{error}</p>
          )}
        </div>

        {patient && (
          <>
            {/* Patient Info */}
            <div className="card mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Patient Information</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold">{patient.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Age / Gender</p>
                  <p className="font-semibold">{patient.age} / {patient.gender}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Patient ID</p>
                  <p className="font-semibold">{patient.patient_id}</p>
                </div>
              </div>
            </div>

            {/* Upload Lab Report Form */}
            <div className="card mb-8">
              <div className="flex items-center gap-3 mb-6">
                <FlaskConical className="w-6 h-6 text-primary-600" />
                <h2 className="text-xl font-bold text-gray-900">Upload Lab Report</h2>
                <span className="ai-badge ml-auto">
                  <Bot className="w-4 h-4" />
                  AI Auto-Tagging Enabled
                </span>
              </div>

              <form onSubmit={handleSubmitReport} className="space-y-4">
                <div>
                  <label className="label">Report Type</label>
                  <select
                    value={reportForm.report_type}
                    onChange={(e) => setReportForm({ ...reportForm, report_type: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">Select Report Type</option>
                    <option value="Complete Blood Count (CBC)">Complete Blood Count (CBC)</option>
                    <option value="Chest X-Ray">Chest X-Ray</option>
                    <option value="Blood Culture">Blood Culture</option>
                    <option value="Urinalysis">Urinalysis</option>
                    <option value="CT Scan">CT Scan</option>
                    <option value="MRI">MRI</option>
                    <option value="Ultrasound">Ultrasound</option>
                    <option value="Liver Function Test">Liver Function Test</option>
                    <option value="Kidney Function Test">Kidney Function Test</option>
                    <option value="Lipid Profile">Lipid Profile</option>
                  </select>
                </div>

                <div>
                  <label className="label">Report Findings</label>
                  <textarea
                    value={reportForm.findings}
                    onChange={(e) => setReportForm({ ...reportForm, findings: e.target.value })}
                    className="input-field"
                    rows="6"
                    placeholder="Enter detailed lab findings, test results, observations..."
                    required
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    💡 AI will automatically tag this report based on content
                  </p>
                </div>

                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Upload Report with AI Tagging
                </button>
              </form>
            </div>

            {/* Info Box */}
            <div className="card bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <Bot className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">AI-Powered Auto-Tagging</h3>
                  <p className="text-blue-800 text-sm">
                    Our AI system automatically analyzes lab report content and adds relevant tags 
                    such as "blood_test", "abnormal", "imaging", "microbiology", etc. This helps 
                    doctors quickly identify key findings and prioritize patient care.
                  </p>
                  <p className="text-blue-700 text-xs mt-2 italic">
                    Note: AI tags are suggestions only. All reports should be reviewed by qualified personnel.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {!patient && !error && (
          <div className="card text-center py-12">
            <FlaskConical className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Enter Patient ID to Begin
            </h3>
            <p className="text-gray-600">
              Search for a patient to upload their lab reports
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LabDashboard;
