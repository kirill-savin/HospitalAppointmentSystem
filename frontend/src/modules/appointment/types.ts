// Literal union matching the Java AppointmentType enum
export type AppointmentType =
  | 'URGENT'
  | 'PLANNED'
  | 'UNPLANNED'
  | 'CANCELED';

// Matches the backend AppointmentResponseModel DTO.
// date is a LocalDate: Spring Boot serializes it as a [YYYY, M, D] array
// (Jackson 2.x default) unless configured otherwise.
export interface AppointmentResponseModel {
  id: number;
  doctorId: string;
  patientId: string;
  date: string | number[];
  office: string;
  type: AppointmentType;
}

// Matches the backend AppointmentRequestModel DTO
export interface AppointmentRequestModel {
  doctorId: string;
  patientId: string;
  date: string | number[];
  office: string;
  type: AppointmentType;
}