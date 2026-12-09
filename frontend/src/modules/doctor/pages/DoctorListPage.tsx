import { useEffect, useState } from 'react';
import type { DoctorResponseModel, DoctorRequestModel } from '../types';
import { getData, postData, putData, deleteData, API_BASE } from '@/services/api';
import { getErrorMessage } from '@/utils/errorHandler';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { LoadingState } from '@/components/ui/LoadingState';

const BASE_URL = `${API_BASE}/doctors`;

const SPECIALIZATIONS = [
  'SURGEON',
  'PSYCHIATRIST',
  'PEDIATRICIAN',
  'PATHOLOGIST',
  'GYNECOLOGIST',
  'NEUROLOGIST',
  'PARAMEDIC',
  'CARDIOLOGIST',
] as const;

type Specialization = (typeof SPECIALIZATIONS)[number];

const emptyForm: DoctorRequestModel = {
  firstName: '',
  lastName: '',
  specialization: 'CARDIOLOGIST',
};

export const DoctorListPage = () => {
  const [doctors, setDoctors] = useState<DoctorResponseModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<DoctorRequestModel>(emptyForm);

  const loadDoctors = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getData<DoctorResponseModel[]>(BASE_URL);
      setDoctors(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const startEdit = (d: DoctorResponseModel) => {
    setEditId(d.doctorId);
    setForm({
      firstName: d.firstName,
      lastName: d.lastName,
      specialization: d.specialization,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editId) {
        const res = await putData(BASE_URL, editId, form);
        if (!res.ok) throw new Error(`Failed to update doctor (${res.status})`);
      } else {
        const res = await postData(BASE_URL, form);
        if (!res.ok) throw new Error(`Failed to create doctor (${res.status})`);
      }
      resetForm();
      await loadDoctors();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (d: DoctorResponseModel) => {
    if (!window.confirm(`Delete doctor ${d.firstName} ${d.lastName}?`)) return;
    setError(null);
    try {
      await deleteData(BASE_URL, d.doctorId);
      await loadDoctors();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="grid">
      <h2>Doctors</h2>

      {isLoading && <LoadingState />}
      {error && <ErrorBanner message={error} />}

      <div className="card grid">
        <h3>{editId ? 'Edit Doctor' : 'Add Doctor'}</h3>
        <form className="grid" onSubmit={handleSubmit}>
          <label>
            First Name
            <input
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
          </label>
          <label>
            Last Name
            <input
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </label>
          <label>
            Specialization
            <select
              value={form.specialization}
              onChange={(e) =>
                setForm({
                  ...form,
                  specialization: e.target.value as Specialization,
                })
              }
            >
              {SPECIALIZATIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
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
              <th>First Name</th>
              <th>Last Name</th>
              <th>Specialization</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.doctorId}>
                <td>{d.firstName}</td>
                <td>{d.lastName}</td>
                <td>{d.specialization}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="secondary" onClick={() => startEdit(d)}>
                    Edit
                  </button>{' '}
                  <button onClick={() => handleDelete(d)}>Delete</button>
                </td>
              </tr>
            ))}
            {doctors.length === 0 && !isLoading && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: '#526174' }}>
                  No doctors found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}