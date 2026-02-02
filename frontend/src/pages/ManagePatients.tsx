import { useEffect, useState } from 'react';
import { Trash2, RefreshCw } from 'lucide-react';
import Swal from 'sweetalert2';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { getPatients, deletePatient, Patient } from '../services/api';

const ManagePatients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const data = await getPatients();
      setPatients(data);
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Unable to load patients. Please try again.',
        confirmButtonColor: '#3B82F6',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadPatients();
  };

  const handleDelete = async (patientId: string, patientName: string) => {
    const result = await Swal.fire({
      title: 'Confirm Discharge',
      text: `Are you sure you want to discharge ${patientName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Yes, discharge',
      cancelButtonText: 'Cancel',
    });

    if (result.isConfirmed) {
      try {
        await deletePatient(patientId);

        Swal.fire({
          icon: 'success',
          title: 'Patient Discharged',
          text: `${patientName} has been discharged successfully.`,
          confirmButtonColor: '#3B82F6',
        });

        loadPatients();
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Unable to discharge patient. Please try again.',
          confirmButtonColor: '#3B82F6',
        });
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <PageHeader
        title="Manage Patients"
        subtitle="View and manage all registered patients"
        action={
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn-primary flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-100 to-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Patient ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Age
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Bed Number
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Doctor Phone
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Nurse Phone
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {patients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Users className="w-12 h-12 text-slate-300 mb-2" />
                      <p className="text-slate-500 font-medium">No patients registered yet</p>
                      <p className="text-sm text-slate-400">Start by registering a new patient</p>
                    </div>
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient.patient_id} className="hover:bg-blue-50/70 transition-all duration-200 group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-slate-900 bg-gradient-to-r from-slate-100 to-slate-50 px-3 py-1.5 rounded-lg group-hover:bg-gradient-to-r group-hover:from-blue-100 group-hover:to-blue-50 transition-all">
                        {patient.patient_id}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {patient.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                      {patient.age}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                      {patient.bed_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono group-hover:text-slate-900 transition-colors">
                      {patient.doctor_phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono group-hover:text-slate-900 transition-colors">
                      {patient.nurse_phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`badge ${
                          patient.status === 'Discharged'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-green-100 text-green-700'
                        } group-hover:scale-110 transition-transform`}
                      >
                        <span className={`w-2 h-2 rounded-full mr-2 ${
                          patient.status === 'Discharged' ? 'bg-slate-500' : 'bg-green-500 animate-pulse'
                        }`}></span>
                        {patient.status || 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleDelete(patient.patient_id, patient.name)}
                        className="p-2.5 hover:bg-red-100 rounded-lg text-red-500 hover:text-red-700 hover:shadow-md transition-all duration-200 group/btn"
                        title="Discharge Patient"
                      >
                        <Trash2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagePatients;
