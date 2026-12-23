export type Role = "attendee" | "organizer";

export interface AuthPayload {
  id: number;
  role: Role;
}

export interface UserSummary extends AuthPayload {
  name: string;
  email: string;
}

export interface PublicUser extends UserSummary {
  created_at: Date;
  updated_at: Date;
}

export interface UserRecord extends PublicUser {
  password: string;
}