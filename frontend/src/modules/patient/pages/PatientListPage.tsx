import { useEffect, useState } from 'react';
import type { PatientResponseModel, PatientRequestModel } from '../types';
import { getData, postData, putData, deleteData, API_BASE } from '@/services/api';
import { getErrorMessage } from '@/utils/errorHandler';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { LoadingState } from '@/components/ui/LoadingState';

const BASE_URL = `${API_BASE}/patients`;

const emptyForm: PatientRequestModel = {
  firstName: '',
  lastName: '',
  phoneNumber: '',
};

export const PatientListPage = () => {
  const [patients, setPatients] = useState<PatientResponseModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<PatientRequestModel>(emptyForm);

  const loadPatients = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getData<PatientResponseModel[]>(BASE_URL);
      setPatients(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const startEdit = (p: PatientResponseModel) => {
    setEditId(p.patientId);
    setForm({
      firstName: p.firstName,
      lastName: p.lastName,
      phoneNumber: p.phoneNumber,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editId) {
        const res = await putData(BASE_URL, editId, form);
        if (!res.ok) throw new Error(`Failed to update patient (${res.status})`);
      } else {
        const res = await postData(BASE_URL, form);
        if (!res.ok) throw new Error(`Failed to create patient (${res.status})`);
      }
      resetForm();
      await loadPatients();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (p: PatientResponseModel) => {
    if (!window.confirm(`Delete patient ${p.firstName} ${p.lastName}?`)) return;
    setError(null);
    try {
      await deleteData(BASE_URL, p.patientId);
      await loadPatients();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="grid">
      <h2>Patients</h2>

      {isLoading && <LoadingState />}
      {error && <ErrorBanner message={error} />}

      <div className="card grid">
        <h3>{editId ? 'Edit Patient' : 'Add Patient'}</h3>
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
            Phone Number
            <input
              required
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            />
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
              <th>Phone Number</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.patientId}>
                <td>{p.firstName}</td>
                <td>{p.lastName}</td>
                <td>{p.phoneNumber}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="secondary" onClick={() => startEdit(p)}>
                    Edit
                  </button>{' '}
                  <button onClick={() => handleDelete(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {patients.length === 0 && !isLoading && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: '#526174' }}>
                  No patients found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}