export interface UserProfileRequest {
  fullName: string;
  email: string;
  phoneNumber: string;
  addresses: string[];
  bio?: string;
}

export interface UserProfileResponse {
  stats: Record<string, unknown>;
  bio: string;
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  addresses: string[];
  profilePhotoUrl?: string | null;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  notification: Record<string, string>;
}
