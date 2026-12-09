import { Routes, Route, Navigate } from 'react-router-dom';
import { DoctorListPage } from '@/modules/doctor/pages/DoctorListPage';
import { PatientListPage } from '@/modules/patient/pages/PatientListPage';
import { AppointmentListPage } from '@/modules/appointment/pages/AppointmentListPage';

export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/appointments" replace />} />
    <Route path="/appointments" element={<AppointmentListPage />} />
    <Route path="/doctors" element={<DoctorListPage />} />
    <Route path="/patients" element={<PatientListPage />} />
    <Route path="*" element={<p>Page not found</p>} />
  </Routes>
);