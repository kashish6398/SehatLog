import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  patientAPI, 
  notesAPI, 
  prescriptionsAPI, 
  labAPI 
} from '../services/api';
import { 
  LogOut, 
  Search, 
  FileText, 
  Pill, 
  FlaskConical,
  Bot,
  Plus,
  Clock
} from 'lucide-react';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [patientId, setPatientId] = useState('');
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('notes');

  // Form states
  const [noteForm, setNoteForm] = useState({ content: '', category: 'observation' });
  const [prescriptionForm, setPrescriptionForm] = useState({
    medicine_name: '',
    dosage: '',
    frequency: '',
    duration: ''
  });
  const [aiSummary, setAiSummary] = useState(null);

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
      const response = await patientAPI.getCompleteRecord(patientId);
      setPatientData(response.data);
      
      // Fetch AI summary
      const summaryResponse = await notesAPI.getAISummary(patientId);
      setAiSummary(summaryResponse.data.ai_summary);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch patient data');
      setPatientData(null);
      setAiSummary(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!patientData) return;

    try {
      await notesAPI.createNote(
        patientId,
        noteForm.content,
        noteForm.category
      );
      
      setNoteForm({ content: '', category: 'observation' });
      alert('Clinical note added successfully!');
      
      // Refresh patient data
      searchPatient();
    } catch (err) {
      alert('Failed to add note: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    if (!patientData) return;

    try {
      await prescriptionsAPI.createPrescription(
        patientId,
        prescriptionForm.medicine_name,
        prescriptionForm.dosage,
        prescriptionForm.frequency,
        prescriptionForm.duration
      );
      
      setPrescriptionForm({
        medicine_name: '',
        dosage: '',
        frequency: '',
        duration: ''
      });
      alert('Prescription added successfully!');
      
      // Refresh patient data
      searchPatient();
    } catch (err) {
      alert('Failed to add prescription: ' + (err.response?.data?.detail || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Doctor Dashboard</h1>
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

        {patientData && (
          <>
            {/* Patient Info */}
            <div className="card mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Patient Information</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold">{patientData.patient.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Age / Gender</p>
                  <p className="font-semibold">{patientData.patient.age} / {patientData.patient.gender}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    patientData.patient.status === 'admitted' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {patientData.patient.status}
                  </span>
                </div>
              </div>
            </div>

            {/* AI Summary */}
            {aiSummary && (
              <div className="card mb-8 ai-glow">
                <div className="flex items-center gap-3 mb-4">
                  <Bot className="w-6 h-6 text-accent-600" />
                  <h2 className="text-xl font-bold text-gray-900">AI Clinical Summary</h2>
                  <span className="ai-badge">
                    <Bot className="w-4 h-4" />
                    AI-Assisted (Human review required)
                  </span>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-700 leading-relaxed">{aiSummary.summary}</p>
                  </div>
                  {aiSummary.key_findings && aiSummary.key_findings.length > 0 && (
                    <div>
                      <p className="font-semibold text-gray-900 mb-2">Key Findings:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {aiSummary.key_findings.map((finding, idx) => (
                          <li key={idx} className="text-gray-700">{finding}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="text-xs text-gray-500 italic">{aiSummary.disclaimer}</p>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="card mb-8">
              <div className="flex border-b border-gray-200 mb-6">
                <button
                  onClick={() => setActiveTab('notes')}
                  className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                    activeTab === 'notes'
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Clinical Notes
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('prescriptions')}
                  className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                    activeTab === 'prescriptions'
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Pill className="w-4 h-4" />
                    Prescriptions
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('labs')}
                  className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                    activeTab === 'labs'
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4" />
                    Lab Reports
                  </div>
                </button>
              </div>

              {/* Clinical Notes Tab */}
              {activeTab === 'notes' && (
                <div>
                  <form onSubmit={handleAddNote} className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Add Clinical Note
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="label">Category</label>
                        <select
                          value={noteForm.category}
                          onChange={(e) => setNoteForm({ ...noteForm, category: e.target.value })}
                          className="input-field"
                        >
                          <option value="observation">Observation</option>
                          <option value="diagnosis">Diagnosis</option>
                          <option value="treatment">Treatment</option>
                          <option value="progress">Progress</option>
                        </select>
                      </div>
                      <div>
                        <label className="label">Clinical Note</label>
                        <textarea
                          value={noteForm.content}
                          onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                          className="input-field"
                          rows="4"
                          placeholder="Enter clinical observations, findings, or notes..."
                          required
                        />
                      </div>
                      <button type="submit" className="btn-primary">
                        Add Note
                      </button>
                    </div>
                  </form>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900">Previous Notes</h3>
                    {patientData.notes.map((note) => (
                      <div key={note.note_id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="inline-block px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded">
                              {note.category}
                            </span>
                            <p className="text-sm text-gray-600 mt-1">By {note.doctor_name}</p>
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
                      <p className="text-gray-500 text-center py-8">No clinical notes yet</p>
                    )}
                  </div>
                </div>
              )}

              {/* Prescriptions Tab */}
              {activeTab === 'prescriptions' && (
                <div>
                  <form onSubmit={handleAddPrescription} className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Prescribe Medicine
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="label">Medicine Name</label>
                        <input
                          type="text"
                          value={prescriptionForm.medicine_name}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, medicine_name: e.target.value })}
                          className="input-field"
                          placeholder="e.g., Amoxicillin"
                          required
                        />
                      </div>
                      <div>
                        <label className="label">Dosage</label>
                        <input
                          type="text"
                          value={prescriptionForm.dosage}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                          className="input-field"
                          placeholder="e.g., 500mg"
                          required
                        />
                      </div>
                      <div>
                        <label className="label">Frequency</label>
                        <input
                          type="text"
                          value={prescriptionForm.frequency}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })}
                          className="input-field"
                          placeholder="e.g., Twice daily"
                          required
                        />
                      </div>
                      <div>
                        <label className="label">Duration</label>
                        <input
                          type="text"
                          value={prescriptionForm.duration}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, duration: e.target.value })}
                          className="input-field"
                          placeholder="e.g., 7 days"
                          required
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn-primary mt-4">
                      Add Prescription
                    </button>
                  </form>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900">Current Prescriptions</h3>
                    {patientData.prescriptions.map((rx) => (
                      <div key={rx.prescription_id} className="border border-gray-200 rounded-lg p-4">
                        <div className="grid md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Medicine</p>
                            <p className="font-semibold">{rx.medicine_name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Dosage</p>
                            <p className="font-semibold">{rx.dosage}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Frequency</p>
                            <p className="font-semibold">{rx.frequency}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Duration</p>
                            <p className="font-semibold">{rx.duration}</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          Prescribed by {rx.doctor_name} on {new Date(rx.prescribed_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                    {patientData.prescriptions.length === 0 && (
                      <p className="text-gray-500 text-center py-8">No prescriptions yet</p>
                    )}
                  </div>
                </div>
              )}

              {/* Lab Reports Tab */}
              {activeTab === 'labs' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Lab Reports (View Only)</h3>
                  {patientData.lab_reports.map((report) => (
                    <div key={report.report_id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-lg">{report.report_type}</h4>
                          <p className="text-sm text-gray-600">Uploaded by {report.uploaded_by}</p>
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
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
