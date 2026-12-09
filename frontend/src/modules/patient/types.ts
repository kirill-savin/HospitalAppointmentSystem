// Matches the backend PatientResponseModel DTO
export interface PatientResponseModel {
  patientId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

// Matches the backend PatientRequestModel DTO
export interface PatientRequestModel {
  firstName: string;
  lastName: string;
  phoneNumber: string;
}