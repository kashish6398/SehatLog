import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, FlaskConical, ShieldCheck, User } from 'lucide-react';

const RoleSelection = () => {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'doctor',
      name: 'Doctor',
      icon: Stethoscope,
      description: 'Add clinical notes and prescriptions',
      color: 'primary',
    },
    {
      id: 'lab',
      name: 'Lab Technician',
      icon: FlaskConical,
      description: 'Upload and manage lab reports',
      color: 'primary',
    },
    {
      id: 'admin',
      name: 'Admin',
      icon: ShieldCheck,
      description: 'Manage patients and discharge',
      color: 'accent',
    },
    {
      id: 'patient',
      name: 'Patient',
      icon: User,
      description: 'View your medical records',
      color: 'primary',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-3">
              Select Your Role
            </h1>
            <p className="text-gray-600 text-lg">
              Choose your role to continue to login or signup
            </p>
          </div>

          {/* Role Cards */}
          <div className="grid md:grid-cols-2 gap-6">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  onClick={() => navigate(`/login/${role.id}`)}
                  className={`card text-left hover:scale-105 transform hover:shadow-xl transition-all duration-200 group`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-4 rounded-xl bg-${role.color}-100 group-hover:bg-${role.color}-200 transition-colors`}>
                      <Icon className={`w-8 h-8 text-${role.color}-600`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {role.name}
                      </h3>
                      <p className="text-gray-600">
                        {role.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Back Button */}
          <div className="text-center mt-12">
            <button
              onClick={() => navigate('/')}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
