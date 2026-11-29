export type EventStatus = 'open' | 'cancelled';

export interface Registration {
  studentId: string;
  name: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  capacity: number;
  deadline: string; // "YYYY-MM-DDTHH:MM", local campus time
  status: EventStatus;
  registered: Registration[];
}

export interface EventData {
  now: string; // simulated current time, same format as deadline
  events: CampusEvent[];
}

export interface RegistrationRequest {
  studentId: string;
  name: string;
  eventId: string;
}

export type ReasonCode =
  | 'REGISTERED'
  | 'INVALID_STUDENT_ID'
  | 'INVALID_NAME'
  | 'UNKNOWN_EVENT'
  | 'EVENT_CANCELLED'
  | 'REGISTRATION_CLOSED'
  | 'DUPLICATE'
  | 'EVENT_FULL';

export interface RegistrationResult {
  status: 'REGISTERED' | 'REJECTED';
  reasonCode: ReasonCode;
  message: string;
  seatsLeft: number | null;
}
