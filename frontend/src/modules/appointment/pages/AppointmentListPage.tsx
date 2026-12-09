import { useEffect, useState } from 'react';
import type {
  AppointmentResponseModel,
  AppointmentRequestModel,
  AppointmentType,
} from '../types';
import type { DoctorResponseModel } from '@/modules/doctor/types';
import type { PatientResponseModel } from '@/modules/patient/types';
import { getData, postData, putData, deleteData, API_BASE } from '@/services/api';
import { getErrorMessage } from '@/utils/errorHandler';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { LoadingState } from '@/components/ui/LoadingState';
import { formatLoanDate } from '@/utils/date';

const BASE_URL = `${API_BASE}/appointments`;

const TYPES: AppointmentType[] = ['URGENT', 'PLANNED', 'UNPLANNED', 'CANCELED'];

const emptyForm: Omit<AppointmentRequestModel, 'date'> = {
  doctorId: '',
  patientId: '',
  office: '',
  type: 'PLANNED',
};

// LocalDate arrives from Spring Boot as an ISO string like "2027-01-10".
// Normalize it to the yyyy-mm-dd value used by <input type="date">.
const toInputDate = (d: string | number[]): string => {
  if (Array.isArray(d)) {
    const [y, m, day] = d;
    return `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return d.slice(0, 10);
};

export const AppointmentListPage = () => {
  const [appointments, setAppointments] = useState<AppointmentResponseModel[]>([]);
  const [doctors, setDoctors] = useState<DoctorResponseModel[]>([]);
  const [patients, setPatients] = useState<PatientResponseModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<AppointmentRequestModel>({
    ...emptyForm,
    date: '',
  });

  const loadAll = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [appts, docs, pats] = await Promise.all([
        getData<AppointmentResponseModel[]>(BASE_URL),
        getData<DoctorResponseModel[]>(`${API_BASE}/doctors`),
        getData<PatientResponseModel[]>(`${API_BASE}/patients`),
      ]);
      setAppointments(appts);
      setDoctors(docs);
      setPatients(pats);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetForm = () => {
    setForm({ ...emptyForm, date: '' });
    setEditId(null);
  };

  const startEdit = (a: AppointmentResponseModel) => {
    setEditId(a.id);
    setForm({
      doctorId: a.doctorId,
      patientId: a.patientId,
      date: toInputDate(a.date),
      office: a.office,
      type: a.type,
    });
  };

  const doctorName = (id: string) => {
    const d = doctors.find((x) => x.doctorId === id);
    return d ? `${d.firstName} ${d.lastName}` : id;
  };

  const patientName = (id: string) => {
    const p = patients.find((x) => x.patientId === id);
    return p ? `${p.firstName} ${p.lastName}` : id;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editId) {
        const res = await putData(BASE_URL, String(editId), form);
        if (!res.ok) throw new Error(`Failed to update appointment (${res.status})`);
      } else {
        const res = await postData(BASE_URL, form);
        if (!res.ok) throw new Error(`Failed to create appointment (${res.status})`);
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (a: AppointmentResponseModel) => {
    if (!window.confirm(`Delete appointment #${a.id}?`)) return;
    setError(null);
    try {
      await deleteData(BASE_URL, String(a.id));
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="grid">
      <h2>Appointments</h2>

      {isLoading && <LoadingState />}
      {error && <ErrorBanner message={error} />}

      <div className="card grid">
        <h3>{editId ? 'Edit Appointment' : 'Add Appointment'}</h3>
        <form className="grid" onSubmit={handleSubmit}>
          <label>
            Doctor
            <select
              required
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            >
              <option value="" disabled>
                Select doctor
              </option>
              {doctors.map((d) => (
                <option key={d.doctorId} value={d.doctorId}>
                  {d.firstName} {d.lastName} ({d.specialization})
                </option>
              ))}
            </select>
          </label>
          <label>
            Patient
            <select
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            >
              <option value="" disabled>
                Select patient
              </option>
              {patients.map((p) => (
                <option key={p.patientId} value={p.patientId}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </label>
          <label>
            Office
            <input
              required
              value={form.office}
              onChange={(e) => setForm({ ...form, office: e.target.value })}
            />
          </label>
          <label>
            Type
            <select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as AppointmentType })
              }
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit">{editId ? 'Save' : 'Add'}</button>
            {editId && (
              <button type="button" className="secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Doctor</th>
              <th>Patient</th>
              <th>Date</th>
              <th>Office</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{doctorName(a.doctorId)}</td>
                <td>{patientName(a.patientId)}</td>
                <td>{formatLoanDate(a.date)}</td>
                <td>{a.office}</td>
                <td>{a.type}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="secondary" onClick={() => startEdit(a)}>
                    Edit
                  </button>{' '}
                  <button onClick={() => handleDelete(a)}>Delete</button>
                </td>
              </tr>
            ))}
            {appointments.length === 0 && !isLoading && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: '#526174' }}>
                  No appointments found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}