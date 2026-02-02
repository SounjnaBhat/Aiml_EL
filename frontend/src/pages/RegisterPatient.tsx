import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import PageHeader from '../components/PageHeader';
import { registerPatient, PatientData } from '../services/api';

const RegisterPatient = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PatientData>({
    patient_id: '',
    name: '',
    age: '',
    bed_number: '',
    doctor_phone: '',
    nurse_phone: '',
    family_phone: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await registerPatient(formData);

      Swal.fire({
        icon: 'success',
        title: 'Patient Registered',
        text: `${formData.name} has been successfully registered.`,
        confirmButtonColor: '#2563EB',
      });

      setFormData({
        patient_id: '',
        name: '',
        age: '',
        bed_number: '',
        doctor_phone: '',
        nurse_phone: '',
        family_phone: '',
      });

      setTimeout(() => navigate('/patients'), 1500);
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Registration Failed',
        text: 'Unable to register patient. Please try again.',
        confirmButtonColor: '#2563EB',
      });
    } finally {
      setLoading(false);
    }
  };

  const formFields = [
    { name: 'patient_id', label: 'Patient ID', placeholder: 'P001', type: 'text' },
    { name: 'name', label: 'Full Name', placeholder: 'John Doe', type: 'text' },
    { name: 'age', label: 'Age', placeholder: '35', type: 'number' },
    { name: 'bed_number', label: 'Bed Number', placeholder: 'B-101', type: 'text' },
    { name: 'doctor_phone', label: 'Doctor Phone', placeholder: '+1234567890', type: 'tel' },
    { name: 'nurse_phone', label: 'Nurse Phone', placeholder: '+1234567890', type: 'tel' },
  ];

  return (
    <div>
      <PageHeader
        title="Register Patient"
        subtitle="Add a new patient to the monitoring system"
      />

      <div className="max-w-3xl">
        <div className="card p-8 mb-6">
          <div className="flex items-start gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-900">Required Information</p>
              <p className="text-sm text-slate-600 mt-1">All fields must be filled accurately for proper patient monitoring and emergency contact protocols.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card p-8">
          <div className="flex items-center gap-2 mb-6 pb-6 border-b-2 border-gradient-to-r border-slate-200">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Patient Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {formFields.map((field) => (
              <div key={field.name} className={field.name === 'family_phone' ? 'md:col-span-2' : ''}>
                <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                  {field.label}
                  <span className="text-red-500 ml-1 font-bold">*</span>
                </label>
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name as keyof PatientData]}
                  onChange={handleChange}
                  required
                  className="input-field hover:shadow-md focus:shadow-lg focus:glow transition-all"
                  placeholder={field.placeholder}
                />
              </div>
            ))}

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                Family Contact Phone
                <span className="text-red-500 ml-1 font-bold">*</span>
              </label>
              <input
                type="tel"
                name="family_phone"
                value={formData.family_phone}
                onChange={handleChange}
                required
                className="input-field hover:shadow-md focus:shadow-lg focus:glow transition-all"
                placeholder="+1234567890"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t-2 border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/patients')}
              className="btn-secondary hover:scale-105 active:scale-95 transition-transform"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary hover:scale-105 active:scale-95 transition-transform"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin inline-block">●</span> Registering...
                </span>
              ) : (
                '✓ Register Patient'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPatient;
