import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface PatientData {
  patient_id: string;
  name: string;
  age: string;
  bed_number: string;
  doctor_phone: string;
  nurse_phone: string;
  family_phone: string;
}

export interface Patient extends PatientData {
  status?: string;
}

export interface Alert {
  id?: number;
  patient_id: string;
  patient_name?: string;
  bed_number?: string;
  sign: string;
  timestamp: string;
}

export interface LatestDetection {
  patient_id: string;
  sign: string;
  timestamp: string;
}

export const registerPatient = async (data: PatientData) => {
  const response = await api.post('/register_patient', data);
  return response.data;
};

export const getPatients = async (): Promise<Patient[]> => {
  const response = await api.get('/patients');
  return response.data;
};

export const deletePatient = async (patientId: string) => {
  const response = await api.delete(`/patient/${patientId}`);
  return response.data;
};

export const getAlerts = async (): Promise<Alert[]> => {
  const response = await api.get('/alerts');
  return response.data;
};

export const getLatestDetection = async (): Promise<LatestDetection> => {
  const response = await api.get('/latest_detection');
  return response.data;
};

export default api;
