// Literal union matching the Java Specialization enum
export type Specialization =
  | 'SURGEON'
  | 'PSYCHIATRIST'
  | 'PEDIATRICIAN'
  | 'PATHOLOGIST'
  | 'GYNECOLOGIST'
  | 'NEUROLOGIST'
  | 'PARAMEDIC'
  | 'CARDIOLOGIST';

// Matches the backend DoctorResponseModel DTO
export interface DoctorResponseModel {
  doctorId: string;
  firstName: string;
  lastName: string;
  specialization: Specialization;
}

// Matches the backend DoctorRequestModel DTO
export interface DoctorRequestModel {
  firstName: string;
  lastName: string;
  specialization: Specialization;
}