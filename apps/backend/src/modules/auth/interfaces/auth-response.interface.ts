export interface AuthPayload {
  sub: string;
  email: string;
  role: string;
}

export interface AuthProfile {
  firstName?: string;
  lastName?: string;
  country?: string;
  phone?: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthPayload & AuthProfile;
}
